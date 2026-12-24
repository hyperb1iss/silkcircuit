export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => x * x * (3 - 2 * x);
export const outCubic = (x) => 1 - (1 - x) ** 3;
export const outQuint = (x) => 1 - (1 - x) ** 5;
export const outExpo = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
export const inCubic = (x) => x ** 3;
export const inQuint = (x) => x ** 5;
export const inOutCubic = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const inOutQuint = (x) => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2);
export const outBack = (x, s = 1.4) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;

/** A seeded generator, so every run of the film is the same film. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Column-major 4x4 matrices. */
export const mat = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  chain: (...ms) => ms.reduce(mat.mul),
  move: (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  scale: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  },
  ry(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  },
  rz(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
};

export const W = 3840;
export const H = 2160;
const FOV = (36 * Math.PI) / 180;
export const DIST = H / 2 / Math.tan(FOV / 2);

/**
 * World units are 4K pixels with y down and z toward the viewer. At zoom 1 the
 * plane z = 0 maps one unit to one pixel, so type sits on the pixel grid.
 */
export function camera({ x = 0, y = 0, z = 0, zoom = 1, pitch = 0, yaw = 0, roll = 0, sx = 0, sy = 0 } = {}) {
  const near = 20;
  const far = 90000;
  const f = 1 / Math.tan(FOV / 2);
  const proj = [
    f / (W / H), 0, 0, 0,
    0, -f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ];
  proj[8] = -(sx / (W / 2));
  proj[9] = sy / (H / 2);
  return mat.chain(
    proj,
    mat.move(0, 0, -DIST / zoom),
    mat.rx(pitch),
    mat.ry(yaw),
    mat.rz(roll),
    mat.move(-x, -y, -z),
  );
}

/** Pixels with the origin at the top left, for everything pinned to the frame. */
export const flat = () => [2 / W, 0, 0, 0, 0, -2 / H, 0, 0, 0, 0, 0, 0, -1, 1, 0, 1];
