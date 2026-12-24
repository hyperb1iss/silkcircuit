// Everything made of letters and rectangles: terminal screens, the flips
// between variants, the flights between apps, captions and the statusline.

import { program } from "./gl.js";
import { CW, CH } from "./atlas.js";
import { rng } from "./math.js";

const WORDS = 26;

const VS = `
layout(location=0) in vec4 i_a;     // pose A: x y z scale, at the cell center
layout(location=1) in vec4 i_b;     // pose B
layout(location=2) in vec4 i_quad;  // offset and size around the center
layout(location=3) in vec4 i_uv;
layout(location=4) in vec4 i_t;     // start, duration, seed, unused
layout(location=5) in vec4 i_m;     // half, role, elevation A, elevation B
layout(location=6) in vec4 i_ca;
layout(location=7) in vec4 i_cb;

uniform mat4 u_vp, u_model;
uniform float u_now;
uniform vec4 u_flip;   // direction x y, radial, length
uniform vec4 u_flip2;  // progress, width, side (-1 off, 0 leaving, 1 arriving), axis
uniform vec4 u_flipO;  // origin x y, block w h
uniform vec2 u_grid;   // where the block grid starts
uniform vec4 u_lift;   // elevation step, constant, role step, flight arc
uniform vec4 u_mono;   // color to fade toward, amount

out vec2 v_uv;
out vec2 v_plane;
out vec4 v_col;
flat out float v_solid;

float ease(float x) { return x < .5 ? 4.*x*x*x : 1. - pow(-2.*x + 2., 3.)/2.; }

// Letters travel the way traces do: 45 degrees first, then straight.
vec2 route(vec2 a, vec2 b, float e, float seed) {
  vec2 d = b - a;
  vec2 m = abs(d);
  float diag = min(m.x, m.y);
  vec2 s = sign(d);
  float l1 = diag * 1.41421356;
  float l2 = max(m.x, m.y) - diag;
  float at = e * (l1 + l2);
  vec2 straight = m.x > m.y ? vec2(s.x, 0.) : vec2(0., s.y);
  if (seed < .5) {
    return at < l1 ? a + s * at * .70710678 : a + s * diag + straight * (at - l1);
  }
  return at < l2 ? a + straight * at : a + straight * l2 + s * (at - l2) * .70710678;
}

void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  float p = i_t.y <= 0. ? step(i_t.x, u_now) : clamp((u_now - i_t.x) / i_t.y, 0., 1.);
  float e = ease(p);
  bool gone = false;

  vec3 c = vec3(route(i_a.xy, i_b.xy, e, i_t.z), mix(i_a.z, i_b.z, e));
  float moved = min(1., length(i_b.xy - i_a.xy) / 900.);
  c.z += sin(p * 3.14159265) * u_lift.w * (.25 + .75 * fract(i_t.z * 7.31)) * (.35 + .65 * moved);
  c.z += mix(i_m.z, i_m.w, e) * u_lift.x + u_lift.y + i_m.y * u_lift.z;

  vec2 local = (i_quad.xy + corner * i_quad.zw) * mix(i_a.w, i_b.w, e);
  vec3 q = vec3(local, 0.);
  float shade = 1.;

  // A letter that has to become another one turns edge on to do it.
  if (i_m.x > .5) {
    float ang = e * 3.14159265;
    if (i_m.x < 1.5) gone = e >= .5; else { gone = e < .5; ang -= 3.14159265; }
    q = vec3(q.x * cos(ang), q.y, q.x * sin(ang));
  }

  vec3 w = c + q;
  v_plane = w.xy;

  if (u_flip2.z > -.5) {
    vec2 blk = u_flipO.zw;
    vec2 center = (floor((c.xy - u_grid) / blk) + .5) * blk + u_grid;
    vec2 rel = center - u_flipO.xy;
    float d = mix(dot(rel, u_flip.xy), length(rel), u_flip.z) / u_flip.w;
    float ph = clamp((u_flip2.x * (1. + u_flip2.y) - d) / u_flip2.y, 0., 1.);
    ph = ph * ph * (3. - 2. * ph);
    float ang = ph * 3.14159265;
    if (u_flip2.z < .5) gone = gone || ph >= .5; else { gone = gone || ph < .5; ang -= 3.14159265; }
    vec2 r = w.xy - center;
    float ca = cos(ang), sa = sin(ang);
    if (u_flip2.w < .5) w = vec3(center.x + r.x * ca, center.y + r.y, w.z + r.x * sa);
    else w = vec3(center.x + r.x, center.y + r.y * ca, w.z + r.y * sa);
    w.z += sin(ph * 3.14159265) * min(blk.x, blk.y) * .5;
    shade = mix(.45, 1., abs(ca));
  }

  vec4 col = mix(i_ca, i_cb, i_m.x > .5 ? step(.5, e) : smoothstep(.15, .85, p));
  col.rgb = mix(col.rgb, u_mono.rgb, u_mono.a) * shade;
  v_col = col;
  v_uv = mix(i_uv.xy, i_uv.zw, corner);
  v_solid = i_uv.x < 0. ? 1. : 0.;
  gl_Position = gone || col.a <= 0. ? vec4(2., 2., 2., 1.) : u_vp * u_model * vec4(w, 1.);
}`;

const FS = `
uniform sampler2D u_atlas;
uniform float u_alpha;
uniform float u_gain;   // keeps distant type from fading into the page
uniform vec4 u_clip;    // left, right, slope, on
in vec2 v_uv;
in vec2 v_plane;
in vec4 v_col;
flat in float v_solid;
out vec4 o;
void main() {
  float a = v_solid > .5 ? 1. : min(1., texture(u_atlas, v_uv, -.45).r * u_gain);
  a *= v_col.a * u_alpha;
  if (u_clip.w > .5) {
    float x = v_plane.x + v_plane.y * u_clip.z;
    float f = fwidth(x);
    a *= clamp((x - u_clip.x) / f + .5, 0., 1.) * clamp((u_clip.y - x) / f + .5, 0., 1.);
  }
  if (a <= .002) discard;
  o = vec4(v_col.rgb * a, a);
}`;

export class Cells {
  constructor(gl, atlas) {
    this.gl = gl;
    this.atlas = atlas;
    this.prog = program(gl, VS, FS);
  }

  batch(capacity = 4096) {
    return new Batch(this.gl, this.atlas, capacity);
  }

  draw(batch, {
    vp, model, now = 0, alpha = 1, gain = 1,
    flip = null, lift = [0, 0, 0, 0], mono = [0, 0, 0, 0], clip = null,
  }) {
    if (!batch.count) return;
    const { gl, prog } = this;
    batch.sync();
    prog.use();
    prog.set({
      u_vp: vp,
      u_model: model,
      u_now: now,
      u_alpha: alpha,
      u_gain: gain,
      u_lift: lift,
      u_mono: mono,
      u_atlas: 0,
      u_clip: clip ? [clip[0], clip[1], clip[2], 1] : [0, 0, 0, 0],
      u_flip: flip ? [flip.dir[0], flip.dir[1], flip.radial ? 1 : 0, flip.length] : [1, 0, 0, 1],
      u_flip2: flip ? [flip.p, flip.width, flip.side, flip.axis === "x" ? 1 : 0] : [0, 1, -1, 0],
      u_flipO: flip ? [...flip.origin, ...flip.block] : [0, 0, 1, 1],
      u_grid: flip?.grid ?? [-1920, -1088],
    });
    gl.bindVertexArray(batch.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, batch.count);
  }
}

const rgba = (c, a = 255) => (((a & 255) << 24) | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255)) >>> 0;

export class Batch {
  constructor(gl, atlas, capacity) {
    this.gl = gl;
    this.atlas = atlas;
    this.vao = gl.createVertexArray();
    this.vbo = gl.createBuffer();
    this.count = 0;
    this.#grow(capacity);
  }

  #grow(capacity) {
    const f = new Float32Array(capacity * WORDS);
    if (this.f) f.set(this.f);
    this.f = f;
    this.u = new Uint32Array(f.buffer);
    this.capacity = capacity;
    this.realloc = true;
  }

  clear() {
    this.count = 0;
    this.dirty = true;
    return this;
  }

  /** Append one instance. `a` and `b` are [x, y, z, scale]. */
  add({
    a, b = a, quad, uv, color, colorB = color, alpha = 255, alphaB = alpha,
    start = 0, dur = 0, seed = 0, half = 0, role = 0, elev = 0, elevB = elev,
  }) {
    if (this.count >= this.capacity) this.#grow(this.capacity * 2);
    const i = this.count++ * WORDS;
    const { f, u } = this;
    f.set(a, i);
    f.set(b, i + 4);
    f.set(quad, i + 8);
    f.set(uv, i + 12);
    f[i + 16] = start;
    f[i + 17] = dur;
    f[i + 18] = seed;
    f[i + 20] = half;
    f[i + 21] = role;
    f[i + 22] = elev;
    f[i + 23] = elevB;
    u[i + 24] = rgba(color, alpha);
    u[i + 25] = rgba(colorB, alphaB);
    this.dirty = true;
    return this;
  }

  rect(x, y, w, h, color, extra = {}) {
    return this.add({
      a: [x + w / 2, y + h / 2, 0, 1],
      quad: [-w / 2, -h / 2, w, h],
      uv: this.atlas.solid,
      color,
      ...extra,
    });
  }

  /** Display type. `x` is the left edge, `y` the middle, `em` the size. */
  text(str, x, y, em, color, extra = {}) {
    let pen = x;
    for (const ch of str) {
      const g = this.atlas.letter(ch);
      if (ch !== " ") {
        this.add({
          a: [pen + em * 0.3, y, 0, em],
          quad: g.quad,
          uv: g.uv,
          color,
          ...(typeof extra === "function" ? extra(pen, ch) : extra),
        });
      }
      pen += em * 0.6;
    }
    return pen;
  }

  sync() {
    const { gl } = this;
    if (!this.dirty && !this.realloc) return;
    this.atlas.upload();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    if (this.realloc) {
      gl.bufferData(gl.ARRAY_BUFFER, this.f.byteLength, gl.DYNAMIC_DRAW);
      const stride = WORDS * 4;
      for (let k = 0; k < 6; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, stride, k * 16);
        gl.vertexAttribDivisor(k, 1);
      }
      for (let k = 0; k < 2; k++) {
        gl.enableVertexAttribArray(6 + k);
        gl.vertexAttribPointer(6 + k, 4, gl.UNSIGNED_BYTE, true, stride, 96 + k * 4);
        gl.vertexAttribDivisor(6 + k, 1);
      }
      this.realloc = false;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.f, 0, this.count * WORDS);
    this.dirty = false;
  }
}

// ── Screens ─────────────────────────────────────────────────────────────────

export const [CHAR, FG, BG, STYLE, WIDTH, UL, ULC] = [0, 1, 2, 3, 4, 5, 6];

/** Center of a cell in world units, with the screen centered on the origin. */
export const cellAt = (s, i) => [
  ((i % s.cols) + 0.5 - s.cols / 2) * CW,
  (((i / s.cols) | 0) + 0.5 - s.rows / 2) * CH,
];

export const inked = (c) => c[CHAR] !== " " && c[CHAR] !== "" && c[CHAR] !== "\u00a0";

const glyphOf = (atlas, c) => atlas.cell(c[CHAR], c[STYLE] & 1, c[STYLE] & 2);

/** Turn a captured screen into two batches, the surfaces and the ink. */
export function buildScreen(cells, screen, { elev = () => 0, role = () => 0, reveal = null } = {}) {
  const n = screen.cells.length;
  const bg = cells.batch(n);
  const ink = cells.batch(n);
  fillScreen(bg, ink, screen, { elev, role, reveal });
  return { screen, bg, ink };
}

export function fillScreen(bg, ink, screen, { elev = () => 0, role = () => 0, reveal = null, keep = null } = {}) {
  const { atlas } = bg;
  bg.clear();
  ink.clear();
  screen.cells.forEach((c, i) => {
    if (keep && !keep(i)) return;
    const [x, y] = cellAt(screen, i);
    const e = elev(i, c);
    bg.add({ a: [x, y, 0, 1], quad: [-CW / 2, -CH / 2, CW, CH], uv: atlas.solid, color: c[BG], elev: e });
    const r = reveal?.(i, c);
    const base = { a: [x, y, 0, 1], elev: e, role: role(i, c), ...r };
    if (inked(c)) {
      const g = glyphOf(atlas, c);
      ink.add({ ...base, quad: g.quad, uv: g.uv, color: r ? r.from : c[FG], colorB: c[FG] });
    }
    if (c[UL]) {
      const g = atlas.under(c[UL]);
      const color = c[ULC] >= 0 ? c[ULC] : c[FG];
      ink.add({ ...base, quad: g.quad, uv: g.uv, color: r ? r.from : color, colorB: color });
    }
  });
}

/**
 * Plan the flight from one screen to the next. Every letter of B is an actual
 * letter of A: same character where one is free, nearest first, and the rest
 * turn over on the way.
 */
export function buildFlight(cells, A, B, { start, dur, spread, seed = 1 }) {
  const { atlas } = cells;
  const ink = cells.batch(6000);
  const rand = rng(seed);
  const pool = new Map();
  const from = [];
  A.cells.forEach((c, i) => {
    if (!inked(c)) return;
    const k = from.push({ c, p: cellAt(A, i), used: false }) - 1;
    if (!pool.has(c[CHAR])) pool.set(c[CHAR], []);
    pool.get(c[CHAR]).push(k);
  });
  const to = [];
  B.cells.forEach((c, i) => inked(c) && to.push({ c, p: cellAt(B, i) }));

  // Walk the arrivals in a shuffled order so no corner gets all the near ones.
  const order = to.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0;
    [order[i], order[j]] = [order[j], order[i]];
  }
  const near = (list, p) => {
    let best = -1;
    let low = Infinity;
    for (let k = 0; k < list.length; k++) {
      const q = from[list[k]].p;
      const d = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + rand() * 500;
      if (d < low) [low, best] = [d, k];
    }
    return best;
  };
  const left = [];
  const fly = (a, b) => {
    const s = start + rand() * spread;
    const common = { a: [...a.p, 0, 1], b: [...b.p, 0, 1], start: s, dur: dur * (0.8 + rand() * 0.2), seed: rand() };
    const ga = glyphOf(atlas, a.c);
    const same = a.c[CHAR] === b.c[CHAR] && (a.c[STYLE] & 3) === (b.c[STYLE] & 3);
    if (same) {
      ink.add({ ...common, quad: ga.quad, uv: ga.uv, color: a.c[FG], colorB: b.c[FG] });
      return;
    }
    const gb = glyphOf(atlas, b.c);
    ink.add({ ...common, quad: ga.quad, uv: ga.uv, color: a.c[FG], half: 1 });
    ink.add({ ...common, quad: gb.quad, uv: gb.uv, color: b.c[FG], half: 2 });
  };
  for (const i of order) {
    const b = to[i];
    const list = pool.get(b.c[CHAR]);
    if (!list?.length) {
      left.push(b);
      continue;
    }
    const k = near(list, b.p);
    const a = from[list[k]];
    list.splice(k, 1);
    a.used = true;
    fly(a, b);
  }
  const spare = from.filter((a) => !a.used);
  left.forEach((b, i) => fly(spare.length ? spare[i % spare.length] : from[(rand() * from.length) | 0], b));
  spare.slice(left.length).forEach((a) => fly(a, to[(rand() * to.length) | 0]));
  return ink;
}
