// The other half of the name. One set of threads, two behaviors: silk, a sheet
// that folds and catches the light, and circuit, the same threads snapped onto
// 45 degree traces.

import { program } from "./gl.js";

const VS = `
uniform sampler2D u_path;    // circuit points, one row per thread
uniform sampler2D u_info;    // ribbon, offset in the ribbon, seed, width / then rgb and pad
uniform mat4 u_vp;
uniform vec2 u_res;
uniform float u_time, u_segs, u_px, u_dim;
uniform vec3 u_bg;
uniform vec4 u_snap;         // time, duration, stagger, on
uniform vec4 u_draw;         // head start, tail start, per thread stagger, duration (0 = whole)
uniform float u_calm;
flat out vec2 v_a;
flat out vec2 v_b;
flat out float v_r;
flat out vec3 v_c0;
flat out vec3 v_c1;
out vec2 v_p;

float out5(float x) { return 1. - pow(1. - clamp(x, 0., 1.), 5.); }

vec4 silk(float s, vec4 f) {
  float r = f.x, v = f.y, t = u_time;
  float x = mix(-3300., 3300., s);
  float u = x / 1000.;
  float dir = r == 1. ? -1. : 1.;
  float th = 1.25 * sin(u * .85 * dir + t * .75 + r * 2.1) + .75 * sin(u * 1.7 - t * .55 + r * 4.) + r * .7;
  float cy = (r - 1.) * 520. + 230. * sin(u * 1.05 + t * .62 * dir + r * 2.4) + 90. * sin(u * 2.3 - t * .8 + r);
  float hw = 560. + 170. * sin(u * .7 + r * 1.7 + t * .4);
  float roll = th + .55 * sin(v * 2.2 + u * 1.3 + t * .9 + r);
  float y = cy + v * hw * cos(roll);
  float z = v * hw * sin(roll) - 420. + 260. * sin(u * .9 + r * 2.);
  float sheen = pow(abs(cos(roll + .35)), 2.2);
  return vec4(x, y, z, sheen);
}

void main() {
  int segs = int(u_segs);
  int row = gl_InstanceID / segs;
  int seg = gl_InstanceID - row * segs;
  vec4 f = texelFetch(u_info, ivec2(0, row), 0);
  vec4 g = texelFetch(u_info, ivec2(1, row), 0);
  vec4 c0 = texelFetch(u_path, ivec2(seg, row), 0);
  vec4 c1 = texelFetch(u_path, ivec2(seg + 1, row), 0);

  float k = 1.;
  if (u_snap.w > .5) k = out5((u_time - u_snap.x - f.z * u_snap.z) / u_snap.y);
  if (u_snap.w > 1.5) k = 1. - k;
  if (u_snap.w < -.5) k = 0.;

  float s0 = c0.w, s1 = c1.w;
  bool gone = false;
  if (u_draw.w > 0.) {
    float head = clamp((u_time - u_draw.x - g.w * u_draw.z) / u_draw.w, 0., 1.);
    float tail = clamp((u_time - u_draw.y - g.w * u_draw.z) / u_draw.w, 0., 1.);
    head = 1. - pow(1. - head, 2.);
    tail = tail * tail;
    float a = clamp((tail - s0) / max(s1 - s0, 1e-5), 0., 1.);
    float b = clamp((head - s0) / max(s1 - s0, 1e-5), 0., 1.);
    gone = b <= a;
    vec4 d = c1 - c0;
    c1 = c0 + d * b;
    c0 = c0 + d * a;
  }

  vec4 q0 = vec4(0.), q1 = vec4(0.);
  if (k < 1.) {
    q0 = silk(float(seg) / u_segs, f);
    q1 = silk(float(seg + 1) / u_segs, f);
  }
  vec3 p0 = mix(q0.xyz, c0.xyz, k);
  vec3 p1 = mix(q1.xyz, c1.xyz, k);

  vec4 h0 = u_vp * vec4(p0, 1.);
  vec4 h1 = u_vp * vec4(p1, 1.);
  if (h0.w < 60. || h1.w < 60.) gone = true;
  vec2 a = (h0.xy / h0.w * .5 + .5) * u_res;
  vec2 b = (h1.xy / h1.w * .5 + .5) * u_res;
  float r = max(.55 * u_px, f.w * .5 * u_px * 3323. / (.5 * (h0.w + h1.w)));
  float pad = r + 1.5;
  vec2 d = b - a;
  float len = length(d);
  d = len > 1e-3 ? d / len : vec2(1., 0.);
  vec2 n = vec2(-d.y, d.x);
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 p = mix(a - d * pad, b + d * pad, corner.x) + n * (corner.y * 2. - 1.) * pad;
  v_a = a;
  v_b = b;
  v_r = r;
  v_p = p;
  v_c0 = mix(u_bg, g.rgb, mix(.1 + .9 * q0.w, 1., k) * u_dim);
  v_c1 = mix(u_bg, g.rgb, mix(.1 + .9 * q1.w, 1., k) * u_dim);
  gl_Position = gone ? vec4(2., 2., 2., 1.) : vec4(p / u_res * 2. - 1., 0., 1.);
}`;

const FS = `
flat in vec2 v_a;
flat in vec2 v_b;
flat in float v_r;
flat in vec3 v_c0;
flat in vec3 v_c1;
in vec2 v_p;
uniform float u_alpha;
out vec4 o;
void main() {
  vec2 pa = v_p - v_a, ba = v_b - v_a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.);
  float a = clamp(v_r - length(pa - ba * h) + .5, 0., 1.) * u_alpha;
  if (a <= .003) discard;
  o = vec4(mix(v_c0, v_c1, h) * a, a);
}`;

export const SEGS = 96;

/** Resample a polyline to a fixed number of points that still hit its corners. */
function resample(points, n) {
  const lens = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]) || 1e-3;
    lens.push(l);
    total += l;
  }
  const spare = n - lens.length;
  const give = lens.map((l) => 1 + Math.floor((l / total) * spare));
  give[lens.indexOf(Math.max(...lens))] += n - give.reduce((a, b) => a + b, 0);
  const out = [];
  let run = 0;
  lens.forEach((l, i) => {
    for (let k = 0; k < give[i]; k++) {
      const t = k / give[i];
      out.push([
        points[i][0] + (points[i + 1][0] - points[i][0]) * t,
        points[i][1] + (points[i + 1][1] - points[i][1]) * t,
        points[i][2] ?? 0,
        (run + l * t) / total,
      ]);
    }
    run += l;
  });
  const last = points[points.length - 1];
  out.push([last[0], last[1], last[2] ?? 0, 1]);
  return out;
}

export class Threads {
  /** `list` holds { points, color, ribbon, v, seed, width, delay } per thread. */
  constructor(gl, list) {
    this.gl = gl;
    this.prog = Threads.prog ??= program(gl, VS, FS);
    this.count = list.length;
    const path = new Float32Array(list.length * (SEGS + 1) * 4);
    const info = new Float32Array(list.length * 2 * 4);
    list.forEach((it, r) => {
      resample(it.points, SEGS).forEach((p, i) => path.set(p, (r * (SEGS + 1) + i) * 4));
      info.set([it.ribbon ?? 0, it.v ?? 0, it.seed ?? 0, it.width ?? 4], r * 8);
      const c = it.color;
      info.set([(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, it.delay ?? 0], r * 8 + 4);
    });
    this.path = this.#tex(path, SEGS + 1, list.length);
    this.info = this.#tex(info, 2, list.length);
    this.vao = gl.createVertexArray();
  }

  #tex(data, w, h) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return t;
  }

  /** `snap` is null for traces, "silk", or { at, dur, stagger, back }. */
  draw({ vp, time, bg, res, snap = null, draw = null, alpha = 1, dim = 1 }) {
    const { gl, prog } = this;
    prog.use();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.path);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.info);
    gl.activeTexture(gl.TEXTURE0);
    prog.set({
      u_path: 1, u_info: 2, u_vp: vp, u_time: time, u_res: res, u_px: res[1] / 2160,
      u_segs: SEGS, u_bg: bg, u_alpha: alpha, u_dim: dim,
      u_snap: snap === "silk" ? [0, 1, 0, -1] : snap ? [snap.at, snap.dur, snap.stagger, snap.back ? 2 : 1] : [0, 1, 0, 0],
      u_draw: draw ? [draw.head, draw.tail, draw.stagger ?? 1, draw.dur] : [0, 0, 0, 0],
    });
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count * SEGS);
  }
}

const DARKVS = `
uniform mat4 u_vp;
uniform vec4 u_box;
out vec2 v_uv;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  v_uv = c;
  gl_Position = u_vp * vec4(u_box.xy + c * u_box.zw, 0., 1.);
}`;
const DARKFS = `
uniform sampler2D u_field;
uniform float u_split, u_halo, u_spread, u_alpha, u_wipe;
uniform vec3 u_left, u_right, u_bg;
in vec2 v_uv;
out vec4 o;
void main() {
  float d = (texture(u_field, v_uv).r - .5) * 2. * u_spread;
  float f = fwidth(d);
  float body = clamp(d / f + .5, 0., 1.);
  float halo = clamp((d + u_halo) / f + .5, 0., 1.);
  float x = v_uv.x + v_uv.y * .12;
  body *= clamp((u_wipe * 1.14 - x) / fwidth(x) + .5, 0., 1.);
  vec3 c = mix(u_bg, v_uv.x < u_split ? u_left : u_right, body);
  float a = max(halo * step(.001, u_halo), body) * u_alpha;
  o = vec4(c * a, a);
}`;

export class Wordmark {
  constructor(gl, image, meta) {
    this.gl = gl;
    this.meta = meta;
    this.prog = program(gl, DARKVS, DARKFS);
    this.vao = gl.createVertexArray();
    this.tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    const c = new OffscreenCanvas(meta.width, meta.height).getContext("2d", { willReadFrequently: true });
    c.drawImage(image, 0, 0);
    this.px = c.getImageData(0, 0, meta.width, meta.height).data;
  }

  /** The mark `width` units wide, centered on x and y. */
  box(x, y, width) {
    const h = (width * this.meta.height) / this.meta.width;
    return [x - width / 2, y - h / 2, width, h];
  }

  inside(u, v, margin = 0) {
    const { width, height, spread } = this.meta;
    const i = ((v * height) | 0) * width + ((u * width) | 0);
    return (this.px[i * 4] / 255 - 0.5) * 2 * spread > margin;
  }

  draw({ vp, x, y, width, bg, halo = 0, alpha = 1, wipe = 1, left, right }) {
    const { gl, prog, meta } = this;
    prog.use();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.activeTexture(gl.TEXTURE0);
    const norm = (c) => c.map((v) => v / 255);
    prog.set({
      u_vp: vp, u_box: this.box(x, y, width), u_field: 3, u_split: meta.split, u_spread: meta.spread,
      u_halo: halo, u_alpha: alpha, u_wipe: wipe, u_bg: bg,
      u_left: left ?? norm(meta.cyan), u_right: right ?? norm(meta.pink),
    });
    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
