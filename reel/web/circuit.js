// Layouts for the threads once they stop being silk.

import { rng } from "./math.js";

/** Offset a polyline sideways, mitering corners so parallel traces stay parallel. */
export function offset(line, d) {
  const dirs = line.slice(1).map((p, i) => {
    const x = p[0] - line[i][0];
    const y = p[1] - line[i][1];
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  });
  return line.map((p, i) => {
    const a = dirs[Math.max(0, i - 1)];
    const b = dirs[Math.min(dirs.length - 1, i)];
    const n1 = [-a[1], a[0]];
    const n2 = [-b[1], b[0]];
    const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] + ((n1[0] + n2[0]) / k) * d, p[1] + ((n1[1] + n2[1]) / k) * d, p[2] ?? 0];
  });
}

const PER = 10;
const GROUPS = 15;

/**
 * Three stacked boards of parallel traces that leave the middle of the frame
 * clear for the wordmark, ending on vias the way the logo does.
 */
export function boards(ribbons) {
  const rand = rng(11);
  const threads = [];
  const vias = [];
  const depth = [-520, -160, -980];
  ribbons.forEach((palette, r) => {
    const z = depth[r];
    const grow = 1 - z / 3323;
    for (let g = 0; g < GROUPS; g++) {
      const row = g - (GROUPS - 1) / 2;
      const yc = row * 196 * grow + (r - 1) * 40;
      const up = yc < 0 ? -1 : 1;
      const mid = Math.abs(yc) < 470 * grow;
      const fromRight = mid ? (g + r) % 2 === 0 : rand() < 0.5;
      const flip = fromRight ? -1 : 1;
      const jog = (90 + Math.floor(rand() * 4) * 60) * grow;
      const x1 = (-2500 + (up < 0 ? g : GROUPS - 1 - g) * 120 + rand() * 60) * grow;
      const line = [[-3300 * grow, yc]];
      if (mid) {
        const stop = -(1330 + 60 * rand()) * grow;
        const to = yc + (rand() < 0.5 ? -1 : 1) * jog * 0.4;
        line.push([x1 * 0.92, yc], [x1 * 0.92 + Math.abs(to - yc), to], [stop, to]);
      } else {
        const y2 = yc - up * jog;
        const y3 = y2 + up * jog * (rand() < 0.5 ? 1 : 1.6);
        const x2 = x1 + jog;
        const x3 = x2 + (1300 + rand() * 900) * grow;
        const x4 = x3 + Math.abs(y3 - y2);
        line.push([x1, yc], [x2, y2], [x3, y2], [x4, y3]);
        line.push([rand() < 0.45 ? 3300 * grow : x4 + (500 + rand() * 900) * grow, y3]);
      }
      const ends = line[line.length - 1][0] < 3000 * grow;
      for (let i = 0; i < PER; i++) {
        const off = (i - (PER - 1) / 2) * 17 * grow;
        const pts = offset(line, off).map(([x, y]) => [x * flip, y, z]);
        const color = palette[(g * 3 + ((i / 4) | 0)) % palette.length];
        const v = ((g * PER + i) / (GROUPS * PER - 1)) * 2 - 1;
        const seed = Math.min(1, Math.abs(row) / 8 + rand() * 0.25);
        if (ends) {
          // Stagger the ends along a diagonal and close each on a via.
          const last = pts[pts.length - 1];
          last[0] -= flip * (Math.abs(i - 4.5) * 46 + (i % 2) * 58) * grow;
          vias.push({ x: last[0] + flip * 17 * grow, y: last[1], z, color, r: 17 * grow, delay: seed });
        }
        // The silk runs left to right, so a trace from the right is stored backwards.
        threads.push({
          points: fromRight ? pts.reverse() : pts,
          color, ribbon: r, v, seed, width: (i % 5 === 2 ? 6 : 4) * grow, delay: rand(),
        });
      }
    }
  });
  return { threads, vias };
}

/** The S from the logo, traced on the bitmap's own coordinates (817 x 860). */
export const LOGO = {
  strokes: [
    [[502, 175], [333, 175], [214, 311], [214, 363], [366, 491], [404, 491], [423, 510], [423, 557], [393, 588], [351, 588]],
    [[450, 227], [362, 227], [297, 305]],
    [[295, 353], [295, 371], [383, 446], [411, 446], [470, 497], [470, 547], [456, 563]],
    [[487, 275], [398, 275], [363, 311], [363, 361], [398, 392], [478, 392], [601, 494], [601, 544], [471, 688], [289, 688]],
    [[560, 201], [487, 201]],
    [[448, 429], [525, 492], [514, 508], [514, 524], [529, 541], [529, 549], [443, 636], [262, 636]],
    [[318, 622], [318, 632]],
  ],
  rings: [[594, 194, 34], [520, 272, 34], [293, 329, 25], [317, 589, 34], [228, 645, 34]],
  frame: { x: 80, y: 79, w: 660, h: 702, r: 128 },
  center: [410, 430],
};
