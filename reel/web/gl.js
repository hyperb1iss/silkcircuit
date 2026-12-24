export function initGL(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  if (!gl) throw new Error("no WebGL2");
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float targets");
  return gl;
}

export function program(gl, vs, fs) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${src}`);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + src);
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name] = { loc: gl.getUniformLocation(p, info.name), type: info.type };
  }
  const set = (values) => {
    for (const [name, v] of Object.entries(values)) {
      const it = u[name];
      if (!it) continue;
      if (it.type === gl.FLOAT) gl.uniform1f(it.loc, v);
      else if (it.type === gl.FLOAT_VEC2) gl.uniform2fv(it.loc, v);
      else if (it.type === gl.FLOAT_VEC3) gl.uniform3fv(it.loc, v);
      else if (it.type === gl.FLOAT_VEC4) gl.uniform4fv(it.loc, v);
      else if (it.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(it.loc, false, v);
      else gl.uniform1i(it.loc, v);
    }
  };
  return { p, set, use: () => gl.useProgram(p) };
}

// Packs a frame as planar 4:2:0, four samples to a texel: every row of Y, then
// U and V at two rows to a line. BT.709, video range, chroma sited left.
const YUV = `
uniform highp sampler2D u_frame;
uniform vec2 u_size;
out vec4 o;
vec3 at(ivec2 p) {
  ivec2 s = ivec2(u_size);
  p = clamp(p, ivec2(0), s - 1);
  return texelFetch(u_frame, ivec2(p.x, s.y - 1 - p.y), 0).rgb;
}
const vec3 L = vec3(.2126, .7152, .0722);
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy);
  ivec2 s = ivec2(u_size);
  vec4 four;
  for (int k = 0; k < 4; k++) {
    int x = t.x * 4 + k;
    if (t.y < s.y) {
      four[k] = (16. + 219. * dot(at(ivec2(x, t.y)), L)) / 255.;
      continue;
    }
    int line = t.y - s.y;
    bool red = line >= s.y / 4;
    if (red) line -= s.y / 4;
    int half_ = s.x / 2;
    ivec2 c = ivec2(x % half_, line * 2 + x / half_) * 2;
    vec3 m = vec3(0.);
    for (int r = 0; r < 2; r++)
      m += at(c + ivec2(-1, r)) + 2. * at(c + ivec2(0, r)) + at(c + ivec2(1, r));
    m /= 8.;
    float y = dot(m, L);
    four[k] = (128. + 224. * (red ? (m.r - y) / 1.5748 : (m.b - y) / 1.8556)) / 255.;
  }
  o = four;
}`;
const COVER = "void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }";

const texture = (gl, w, h) => {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.activeTexture(gl.TEXTURE0);
  return { t, f };
};

/** A 4x multisampled target that resolves to a readable one. */
export function target(gl, w, h, samples = 4) {
  const ms = gl.createFramebuffer();
  const rb = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb);
  // The canvas has its own pixel format, so the resolve goes through a plain
  // buffer that can be both read back and shown.
  const { t: seen, f: flat } = texture(gl, w, h);
  const video = w % 8 || h % 4 ? null : texture(gl, w / 4, h * 1.5);
  const pack709 = program(gl, COVER, YUV);
  const nothing = gl.createVertexArray();
  return {
    w, h,
    /** Start copying the frame into `pack` without waiting for the GPU. */
    copy(pack, yuv) {
      if (yuv && !video) throw new Error(`${w}x${h} does not divide into 4:2:0`);
      if (yuv) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, video.f);
        gl.viewport(0, 0, w / 4, h * 1.5);
        gl.disable(gl.BLEND);
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, seen);
        gl.activeTexture(gl.TEXTURE0);
        pack709.use();
        pack709.set({ u_frame: 7, u_size: [w, h] });
        gl.bindVertexArray(nothing);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, yuv ? video.f : flat);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack);
      gl.readPixels(0, 0, yuv ? w / 4 : w, yuv ? h * 1.5 : h, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    },
    show() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, flat);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    },
    begin([r, g, b]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      gl.viewport(0, 0, w, h);
      gl.clearColor(r, g, b, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    },
    end() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    },
  };
}
