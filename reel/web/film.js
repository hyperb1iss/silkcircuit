import { CH, CW } from "./atlas.js";
import { BG, CHAR, FG, STYLE, buildFlight, buildScreen, cellAt, fillScreen, inked } from "./cells.js";
import { boards, LOGO } from "./circuit.js";
import {
  camera, clamp, DIST, flat, H, inCubic, inOutCubic, mat, mix, outBack, outCubic, outExpo, outQuint, ramp, rng, smooth, W,
} from "./math.js";
import { Threads } from "./threads.js";

const VARIANTS = ["neon", "vibrant", "soft", "glow", "dawn"];
const APPS = ["nvim", "helix", "lazygit", "btop", "fzf", "delta", "tmux", "bat", "telescope", "fastfetch", "lsd", "procs"];

/** How tall the caption bar is. */
const HUD = 148;

/** Where the picture cuts. Beats are half a second. */
const CUT = { snap: 4, palette: 6, neovim: 10, variants: 20, five: 28, apps: 30, contrast: 42, wall: 48, lockup: 54, end: 60 };

const TOUR = [
  { at: 30, app: "helix", variant: "neon", file: "extras/helix/silkcircuit-neon.toml" },
  { at: 32, app: "lazygit", variant: "vibrant", file: "extras/lazygit/silkcircuit-vibrant.yml" },
  { at: 34, app: "btop", variant: "glow", file: "extras/btop/silkcircuit-glow.theme" },
  { at: 36, app: "fzf", variant: "soft", file: "extras/fzf/silkcircuit-soft.sh" },
  { at: 38, app: "delta", variant: "dawn", file: "extras/git/silkcircuit-dawn.gitconfig" },
  { at: 40, app: "tmux", variant: "neon", file: "extras/tmux/silkcircuit-neon.conf" },
];

const SAY = {
  vibrant: "fully saturated",
  soft: "pastel accents",
  glow: "pure neon",
  dawn: "for daylight",
};

const FLIPS = [
  { at: 20, from: "neon", to: "vibrant", dir: [0.7071, 0.7071], origin: [-1920, -1088], length: 4100, block: [128, 128], width: 0.3, axis: "y" },
  { at: 22, from: "vibrant", to: "soft", dir: [0, 1], origin: [0, -1088], length: 2176, block: [7680, 64], width: 0.55, axis: "x" },
  { at: 24, from: "soft", to: "glow", radial: true, dir: [1, 0], origin: [0, 0], length: 1920, block: [64, 4352], width: 0.4, axis: "y" },
  { at: 26, from: "glow", to: "dawn", radial: true, dir: [1, 0], origin: [0, 1088], length: 2900, block: [64, 64], width: 0.22, axis: "x" },
];

const SLANT = 0.32;
const rgb = (c) => [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
const blend = (a, b, t) => {
  const f = (s) => Math.round(mix((a >> s) & 255, (b >> s) & 255, t)) << s;
  return f(16) | f(8) | f(0);
};
const kick = (t, at, k = 7) => (t < at ? 0 : Math.exp(-(t - at) * k));

function lerpCam(a, b, t) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const d = k === "zoom" ? 1 : 0;
    const x = a[k] ?? d;
    const y = b[k] ?? d;
    o[k] = k === "zoom" ? Math.exp(mix(Math.log(x), Math.log(y), t)) : mix(x, y, t);
  }
  return o;
}

/** Keys are [time, pose, ease]; the ease shapes the move that arrives there. */
function path(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, pose, ease = inOutCubic] = keys[i];
    if (t < at) return lerpCam(keys[i - 1][1], pose, ease(ramp(t, keys[i - 1][0], at)));
  }
  return keys[keys.length - 1][1];
}

export class Film {
  constructor(kit) {
    Object.assign(this, kit);
    this.hudBatch = this.cells.batch(512);
    this.type = this.cells.batch(512);
  }

  async load(json) {
    this.pal = {};
    for (const v of VARIANTS) {
      const { colors } = await json(`/palette/silkcircuit-${v}.json`);
      this.pal[v] = Object.fromEntries(Object.entries(colors).map(([k, c]) => [k, parseInt(c.hex.slice(1), 16)]));
    }
    this.stills = {};
    for (const app of APPS) {
      for (const v of VARIANTS) {
        const s = await json(`../data/stills/${app}-${v}.json`, false);
        if (s) this.stills[`${app}-${v}`] = s;
      }
    }
    const have = Object.keys(this.stills);
    if (!have.length) throw new Error("no captures yet: run capture/run");
    this.missing = [];
    this.still = (app, v) => {
      const s = this.stills[`${app}-${v}`];
      if (s) return s;
      this.missing.push(`${app}-${v}`);
      return this.stills[`${app}-neon`] ?? this.stills[have[0]];
    };
    this.live = await json("../data/live/nvim.json", false);
    this.pairs = await json("../data/pairs.json");
    this.buildAll();
    if (this.missing.length) console.log(`standing in for: ${[...new Set(this.missing)].join(" ")}`);
  }

  buildAll() {
    const n = this.pal.neon;
    const ribbons = [
      [n.cyan, n.cyan_bright, n.purple_muted, n.cyan, n.blue],
      [n.purple, n.pink_bright, n.purple, n.pink, n.purple_muted],
      [n.pink_soft, n.coral, n.pink_bright, n.coral, n.purple],
    ];
    const { threads, vias } = boards(ribbons);
    this.sheet = new Threads(this.gl, threads);
    this.vias = this.cells.batch(vias.length);
    const ring = this.atlas.ring();
    for (const v of vias) {
      const start = CUT.snap + 0.12 + v.delay * 0.5;
      this.vias.add({
        a: [v.x, v.y, v.z, 0], b: [v.x, v.y, v.z, v.r], quad: ring.quad, uv: ring.uv, color: v.color, start, dur: 0.18,
      });
    }

    this.screens = {};
    this.screen = (app, v) => (this.screens[`${app}-${v}`] ??= buildScreen(this.cells, this.still(app, v)));

    this.first = this.live ? { ...this.live, cells: this.live.frames[0].cells } : this.still("nvim", "neon");
    this.buildReveal();
    this.buildLive();
    this.buildTour();
    this.buildPairs();
    this.buildLockup();
  }

  // ── One palette: every color is wired to its tokens ───────────────────────

  buildReveal() {
    const p = this.pal.neon;
    this.roles = [
      ["keyword", p.purple], ["function", p.cyan], ["string", p.pink_soft], ["type", p.yellow],
      ["number", p.coral], ["property", p.cyan_bright], ["comment", p.purple_muted], ["", 0],
    ];
    const slot = new Map(this.roles.map(([, c], i) => [c, i]));
    const at = (c) => CUT.palette + 0.12 + (slot.get(c[FG]) ?? 7) * 0.5;
    const rand = rng(5);
    const when = new Map();
    const wires = [];
    const { cols } = this.first;
    const cells = this.first.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!inked(c) || when.has(i)) continue;
      const start = at(c) + rand() * 0.16;
      let end = i;
      while ((end + 1) % cols && cells[end + 1][FG] === c[FG] && inked(cells[end + 1])) end++;
      for (let k = i; k <= end; k++) when.set(k, start + (end - k) * 0.012);
      if (!slot.has(c[FG]) || c[FG] === 0) continue;
      const [x, y] = cellAt(this.first, end);
      const side = rand() < 0.72 ? 1 : -1;
      const hop = (1 + Math.floor(rand() * 5)) * CH * (rand() < 0.5 ? -1 : 1);
      const sx = side > 0 ? x + CW * 0.6 : cellAt(this.first, i)[0] - CW * 0.6;
      const lane = y + hop;
      wires.push({
        points: [[2700 * side, lane, 3], [sx + side * (Math.abs(hop) + 60), lane, 3], [sx + side * 60, y, 3], [sx, y, 3]],
        color: c[FG], width: 9, delay: start - 0.3,
      });
    }
    this.wires = new Threads(this.gl, wires);
    const grey = blend(p.bg, p.gray, 0.85);
    this.reveal = buildScreen(this.cells, this.first, {
      reveal: (i) => ({ from: grey, start: when.get(i) ?? 9, dur: 0.26 }),
    });
  }

  // ── Neovim, live ──────────────────────────────────────────────────────────

  buildLive() {
    const pair = () => ({ bg: this.cells.batch(4200), ink: this.cells.batch(4200) });
    this.page = pair();
    this.above = pair();
    this.liveAt = -1;
  }

  seek(t) {
    if (!this.live) {
      if (this.liveAt !== 0) {
        fillScreen(this.page.bg, this.page.ink, this.first, {});
        this.above.bg.clear();
        this.above.ink.clear();
        this.shot = { ...this.first, boxes: [] };
        this.liveAt = 0;
      }
      return this.first;
    }
    const { frames } = this.live;
    let k = frames.length - 1;
    while (k > 0 && frames[k].t > t) k--;
    if (k !== this.liveAt) {
      if (this.liveAt < 0 || k < this.liveAt) {
        this.now = frames[0].cells.map((c) => c);
        this.liveAt = 0;
      }
      for (let i = this.liveAt + 1; i <= k; i++) for (const [at, ...c] of frames[i].diff ?? []) this.now[at] = c;
      this.liveAt = k;
      const shot = { ...this.live, cells: this.now, cursor: frames[k].cursor };
      Object.assign(shot, floats(shot));
      fillScreen(this.page.bg, this.page.ink, shot, { keep: (i) => !shot.high[i] });
      fillScreen(this.above.bg, this.above.ink, shot, { keep: (i) => shot.high[i] });
      this.shot = shot;
    }
    return this.shot;
  }

  // ── Everywhere: the letters fly ───────────────────────────────────────────

  buildTour() {
    // The five slats as one screen, so the first flight leaves from all five.
    const base = this.still("nvim", "neon");
    const mixed = {
      ...base,
      cells: base.cells.map((c, i) => {
        const [x, y] = cellAt(base, i);
        const k = clamp(Math.floor(((x + y * SLANT) / W + 0.5) * 5), 0, 4);
        return this.still("nvim", VARIANTS[k]).cells[i] ?? c;
      }),
    };
    this.mixed = buildScreen(this.cells, mixed);
    let prev = this.mixed;
    this.flights = TOUR.map((stop, i) => {
      const next = this.screen(stop.app, stop.variant);
      const ink = buildFlight(this.cells, prev.screen, next.screen, { start: stop.at - 0.66, dur: 0.54, spread: 0.1, seed: 31 + i });
      const flight = { ...stop, from: prev, to: next, ink };
      prev = next;
      return flight;
    });
  }

  // ── Contrast: every pair the tests check ──────────────────────────────────

  buildPairs() {
    const cw = 160;
    const ch = 100;
    const gap = 130;
    this.pairBg = this.cells.batch(1700);
    this.pairInk = this.cells.batch(8000);
    const rand = rng(8);
    let low = null;
    let count = 0;
    VARIANTS.forEach((v, b) => {
      const { roles, surfaces, pairs } = this.pairs.variants[v];
      const bw = surfaces.length * cw;
      const x0 = (b - 2) * (bw + gap) - bw / 2;
      const y0 = (-roles.length * ch) / 2;
      for (const [role, surface, fg, bg, ratio] of pairs) {
        const c = surfaces.indexOf(surface);
        const r = roles.indexOf(role);
        const x = x0 + (c + 0.5) * cw;
        const y = y0 + (r + 0.5) * ch;
        // They spread from the middle of the first shot, one ring to a sixteenth.
        const wave = Math.min(1, Math.hypot(x + 300, (y - 200) * 1.5) / 5200) ** 1.5 * 0.88 + rand() * 0.12;
        const start = CUT.contrast + 0.125 * Math.floor(wave * 24);
        const pose = { a: [x, y, 260, 0], b: [x, y, 0, 1], start, dur: 0.24 };
        this.pairBg.add({ ...pose, quad: [-cw / 2 + 3, -ch / 2 + 3, cw - 6, ch - 6], uv: this.atlas.solid, color: bg });
        const text = ratio.toFixed(ratio < 10 ? 2 : 1);
        [...text].forEach((d, i) => {
          const g = this.atlas.cell(d, true, false);
          const dx = (i - (text.length - 1) / 2) * CW;
          this.pairInk.add({ ...pose, quad: [g.quad[0] + dx, g.quad[1], g.quad[2], g.quad[3]], uv: g.uv, color: fg });
        });
        count++;
        if (!low || ratio < low.ratio) low = { ratio, x, y, role, surface, variant: v, fg, bg };
      }
    });
    this.low = low;
    this.pairCount = count;
  }

  // ── Lockup ────────────────────────────────────────────────────────────────

  buildLockup() {
    const { strokes, rings, center } = LOGO;
    const k = 0.98;
    const place = ([x, y]) => [(x - center[0]) * k, (y - center[1]) * k, 0];
    const cyan = (this.wordmark.meta.cyan[0] << 16) | (this.wordmark.meta.cyan[1] << 8) | this.wordmark.meta.cyan[2];
    this.logo = new Threads(this.gl, strokes.map((s, i) => ({ points: s.map(place), color: cyan, width: 15 * k, delay: i * 0.05 })));
    const ring = this.atlas.ring();
    this.logoRings = this.cells.batch(16);
    rings.forEach(([x, y, r], i) => {
      const [px, py] = place([x, y]);
      this.logoRings.add({
        a: [px, py, 0, 0], b: [px, py, 0, r * k], quad: ring.quad, uv: ring.uv, color: cyan, start: CUT.lockup + 0.3 + i * 0.05, dur: 0.2,
      });
    });

    // Letters from every screen, gathered into the wordmark.
    const rand = rng(77);
    const spots = [];
    const { meta } = this.wordmark;
    const box = this.wordmark.box(0, 0, 2400);
    const sw = 13;
    const sh = 22;
    for (let y = box[1]; y < box[1] + box[3]; y += sh) {
      for (let x = box[0]; x < box[0] + box[2]; x += sw) {
        const u = (x + sw / 2 - box[0]) / box[2];
        const v = (y + sh / 2 - box[1]) / box[3];
        if (u < 1 && v < 1 && this.wordmark.inside(u, v, -2)) spots.push([x + sw / 2, y + sh / 2, u < meta.split]);
      }
    }
    const letters = [];
    for (const app of ["nvim", "helix", "lazygit", "fzf", "delta"]) {
      const s = this.still(app, "neon");
      s.cells.forEach((c) => inked(c) && c[CHAR].codePointAt(0) < 127 && letters.push(c));
    }
    this.gather = this.cells.batch(spots.length);
    const pink = (meta.pink[0] << 16) | (meta.pink[1] << 8) | meta.pink[2];
    for (const [x, y, left] of spots) {
      const c = letters[(rand() * letters.length) | 0];
      const g = this.atlas.cell(c[CHAR], true, false);
      const far = 2600 + rand() * 2600;
      const ang = rand() * Math.PI * 2;
      this.gather.add({
        a: [Math.cos(ang) * far, Math.sin(ang) * far * 0.7, -600 + rand() * 1500, 1.6],
        b: [x, y, 0, 0.56],
        quad: g.quad, uv: g.uv, color: c[FG], colorB: left ? cyan : pink,
        start: CUT.lockup - 0.72 + rand() * 0.16, dur: 0.56, seed: rand(),
      });
    }
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  draw(t, screen) {
    this.t = t;
    this.res = [screen.w, screen.h];
    const scene =
      t < CUT.palette - 0.6 ? "silk"
      : t < CUT.neovim ? "palette"
      : t < CUT.variants - 0.1 ? "neovim"
      : t < CUT.five ? "variants"
      : t < CUT.apps - 0.66 ? "five"
      : t < CUT.contrast - 0.3 ? "apps"
      : t < CUT.wall ? "contrast"
      : t < CUT.lockup - 0.05 ? "wall"
      : "lockup";
    screen.begin(rgb(this.ground(t, scene)));
    this[scene](t);
    screen.end();
  }

  /** The page color behind everything. */
  ground(t, scene) {
    const bg = (v) => this.pal[v].bg;
    if (scene === "variants") {
      let c = bg("neon");
      for (const f of FLIPS) if (t > f.at - 0.12) c = blend(bg(f.from), bg(f.to), smooth(ramp(t, f.at + 0.04, f.at + 0.14)));
      return c;
    }
    if (scene === "five") return blend(bg("dawn"), this.pal.neon.bg_darker, smooth(ramp(t, 28.02, 28.12)));
    if (scene === "apps") {
      let prev = this.pal.neon.bg_darker;
      let c = prev;
      for (const s of TOUR) {
        c = blend(prev, bg(s.variant), smooth(ramp(t, s.at - 0.36, s.at - 0.26)));
        prev = bg(s.variant);
        if (t < s.at + 1) break;
      }
      return c;
    }
    if (scene === "wall") return blend(this.pal.neon.bg_darker, bg("neon"), smooth(ramp(t, 53.3, 53.9)));
    if (scene === "contrast") return this.pal.neon.bg_darker;
    return bg("neon");
  }

  screenAt(s, vp, model, opts = {}) {
    const { inkLift, ...rest } = opts;
    this.cells.draw(s.bg, { vp, model, ...rest });
    const lift = [...(rest.lift ?? [0, 0, 0, 0])];
    lift[1] += inkLift ?? 0;
    this.cells.draw(s.ink, { vp, model, ...rest, lift });
  }

  threads(t, vp, opts = {}) {
    this.sheet.draw({ vp, time: t, bg: rgb(this.pal.neon.bg), res: this.res, ...opts });
  }

  silkCam(t) {
    return camera({
      zoom: 1 + 0.05 * smooth(ramp(t, 0, 6)) + 0.03 * kick(t, CUT.snap, 6),
      yaw: 0.1 * Math.sin(t * 0.5 - 0.6),
      pitch: 0.05 * Math.sin(t * 0.42 + 0.5),
    });
  }

  silk(t) {
    const vp = this.silkCam(t);
    const out = inCubic(ramp(t, CUT.palette - 0.75, CUT.palette - 0.1));
    this.threads(t, vp, { snap: { at: CUT.snap, dur: 0.55, stagger: 0.22 }, dim: 1 - 0.0 * out });
    if (t > CUT.snap) this.cells.draw(this.vias, { vp, model: mat.id(), now: t });
    this.opening(t, vp, 1 - ramp(t, CUT.palette - 0.75, CUT.palette - 0.42));
  }

  opening(t, vp, show) {
    if (show <= 0) return;
    const bg = rgb(this.pal.neon.bg);
    this.wordmark.draw({ vp, x: 0, y: -70, width: 2380, bg, halo: 24, wipe: show });
    const say = "electric meets elegant";
    const em = 92;
    const w = say.length * em * 0.6;
    const n = Math.ceil(say.length * show);
    this.type.clear();
    this.type.rect(-w / 2 - 44, 268, w + 88, 128, this.pal.neon.bg);
    this.type.text(say.slice(0, n), -w / 2, 330, em, this.pal.neon.fg_dark);
    this.cells.draw(this.type, { vp, model: mat.id(), alpha: 1 });
  }

  // The whole screen, its own statusline included, above the film's.
  get stage() {
    return { y: 81, zoom: 0.915 };
  }

  palette(t) {
    const s = this.stage;
    const bg = rgb(this.pal.neon.bg);
    if (t < CUT.palette + 0.2) {
      this.threads(t, this.silkCam(t), {
        draw: { head: -9, tail: CUT.palette - 0.75, stagger: 0.2, dur: 0.6 },
        bg,
      });
    }
    const vp = camera(path([
      [5.4, { x: -200, y: 420, zoom: 0.95, pitch: 0.95, yaw: -0.16, roll: 0.36 }],
      [8.2, { x: -330, y: 150, zoom: 1.22, pitch: 0.5, yaw: -0.08, roll: 0.15 }, outCubic],
      [10.0, { ...s, pitch: 0, yaw: 0, roll: 0 }, inOutCubic],
    ], t));
    const model = mat.id();
    const fade = smooth(ramp(t, 5.4, 6));
    this.cells.draw(this.reveal.bg, { vp, model, alpha: fade });
    this.cells.draw(this.reveal.ink, { vp, model, now: t, alpha: fade, lift: [0, 0, 0, 0] });
    this.wires.draw({ vp, time: t, bg, res: this.res, draw: { head: 0, tail: 0.24, stagger: 1, dur: 0.32 } });
    const k = clamp(Math.floor((t - CUT.palette) / 0.5), 0, 6);
    const [name, color] = this.roles[k];
    this.hud(t, {
      mode: "one palette", tone: this.pal.neon.purple, since: CUT.palette,
      text: `${name}  #${color.toString(16).padStart(6, "0")}`, color, textSince: CUT.palette + k * 0.5, fast: true,
      variant: "neon", enter: CUT.palette - 0.2,
    });
  }

  neovim(t) {
    const s = this.stage;
    this.seek(t - CUT.neovim);
    const vp = camera(path(this.liveKeys ?? [
      [10.0, { ...s }],
      [11.0, { x: -400, y: 60, zoom: 1.46, yaw: 0.1, pitch: 0.05 }, inOutCubic],
      [11.95, { x: -370, y: 80, zoom: 1.5, yaw: 0.08, pitch: 0.05 }, smooth],
      [12.6, { x: -60, y: 330, zoom: 1.28, yaw: -0.15, pitch: 0.12 }, outCubic],
      [13.5, { x: -60, y: 310, zoom: 1.32, yaw: -0.12, pitch: 0.1 }, smooth],
      [14.5, { x: -330, y: 60, zoom: 1.08, yaw: 0.2, pitch: 0.08 }, inOutCubic],
      [15.9, { x: -300, y: 70, zoom: 1.04, yaw: 0.13, pitch: 0.06 }, smooth],
      [16.5, { x: -30, y: 50, zoom: 0.83, yaw: 0.25, pitch: 0.17, roll: -0.025 }, outCubic],
      [17.9, { x: -30, y: 60, zoom: 0.87, yaw: 0.15, pitch: 0.1, roll: -0.012 }, smooth],
      [18.7, { ...s, zoom: 0.885 }, inOutCubic],
      [20.0, { ...s }, (x) => x],
    ], t));
    // Floating windows really float.
    let open = 0;
    for (const [at, high] of [[12.06, 70], [16.03, 170]]) if (t >= at) open = high * outBack(ramp(t, at, at + 0.4));
    const model = mat.id();
    this.screenAt(this.page, vp, model);
    if (this.shot.boxes.length) {
      this.shadow(vp, open);
      this.screenAt(this.above, vp, model, { lift: [0, open, 0, 0] });
    }
    this.cursor(vp, open);
    const acts = ["treesitter", "lsp + blink.cmp", "neo-tree", "telescope", "visual mode"];
    const k = clamp(Math.floor((t - CUT.neovim) / 2), 0, 4);
    this.hud(t, {
      mode: "neovim", tone: this.pal.neon.pink, since: CUT.neovim, text: acts[k], textSince: CUT.neovim + k * 2,
      right: "39 plugin integrations", variant: "neon",
    });
  }

  shadow(vp, open) {
    this.type.clear();
    for (const [x0, y0, x1, y1] of this.shot.boxes) {
      const [cx, cy] = [(x0 - this.shot.cols / 2) * CW, (y0 - this.shot.rows / 2) * CH];
      this.type.rect(cx + 20, cy + 20, (x1 - x0 + 1) * CW + 20, (y1 - y0 + 1) * CH + 20, 0x000000, { alpha: 150 });
    }
    this.cells.draw(this.type, { vp, model: mat.id(), lift: [0, open * 0.2, 0, 0] });
  }

  cursor(vp, open) {
    const c = this.shot?.cursor;
    if (!c || !c[2]) return;
    const i = c[1] * this.shot.cols + c[0];
    const [x, y] = cellAt(this.shot, i);
    const w = c[3] === "bar" ? 5 : CW;
    const p = this.pal.neon;
    this.type.clear();
    this.type.rect(x - CW / 2, y - CH / 2, w, CH, p.cyan);
    const under = this.now[i];
    if (w === CW && inked(under)) {
      const g = this.atlas.cell(under[CHAR], under[STYLE] & 1, under[STYLE] & 2);
      this.type.add({ a: [x, y, 0, 1], quad: g.quad, uv: g.uv, color: p.bg });
    }
    this.cells.draw(this.type, { vp, model: mat.id(), lift: [0, this.shot.high[i] * open, 0, 0] });
  }

  /** Pull a tilted camera back until the whole page sits above the caption bar. */
  fit(p) {
    const room = H - HUD;
    for (let i = 0; i < 4; i++) {
      const m = camera(p);
      const ys = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => {
        const [x, y] = [u * W / 2, v * 17 * CH];
        return (1 - (m[1] * x + m[5] * y + m[13]) / (m[3] * x + m[7] * y + m[15])) * (H / 2);
      });
      const top = Math.min(...ys);
      const bottom = Math.max(...ys);
      p.zoom *= Math.min(1, room / (bottom - top));
      p.y += Math.max(0, bottom - room) / p.zoom;
    }
    return p;
  }

  variantCam(t) {
    const s = this.stage;
    const lean = [0, 0.13, -0.1, 0.12, -0.08];
    const keys = [[20, { ...s }]];
    FLIPS.forEach((f, i) => {
      keys.push([f.at + 0.5, { x: 0, y: 76, zoom: 0.925, yaw: lean[i + 1], pitch: 0.05 + 0.03 * i, roll: lean[i + 1] * 0.12 }, outCubic]);
      keys.push([f.at + 1.95, { ...s, yaw: lean[i + 1] * 0.1 }, smooth]);
    });
    const p = path(keys, t);
    for (const f of FLIPS) p.zoom *= 1 - 0.045 * kick(t, f.at, 5) * ramp(t, f.at - 0.05, f.at);
    return camera(this.fit(p));
  }

  variants(t) {
    let f = FLIPS[0];
    for (const x of FLIPS) if (t >= x.at - 0.12) f = x;
    const p = outCubic(ramp(t, f.at - 0.12, f.at + 0.72));
    const vp = this.variantCam(t);
    const model = mat.id();
    const a = this.screen("nvim", f.from);
    const b = this.screen("nvim", f.to);
    if (p < 1) this.screenAt(a, vp, model, { flip: { ...f, p, side: 0 } });
    this.screenAt(b, vp, model, p < 1 ? { flip: { ...f, p, side: 1 } } : {});
    const v = f.to;
    this.hud(t, {
      mode: v, tone: this.pal[v].purple, since: f.at, text: SAY[v], textSince: f.at + 0.1,
      right: `${VARIANTS.indexOf(v) + 1}/5`, variant: v,
    });
  }

  five(t) {
    const s = this.stage;
    const vp = camera(path([
      [28, { ...s }],
      [29.4, { ...s, zoom: 0.925 }, (x) => outCubic(x) * 0.7 + x * 0.3],
    ], t));
    if (t < 28.7) this.screenAt(this.screen("nvim", "dawn"), vp, mat.id());
    VARIANTS.forEach((v, i) => {
      const k = outExpo(ramp(t, 27.94 + i * 0.055, 28.5 + i * 0.055));
      const dy = (1 - k) * 2600 * (i % 2 ? 1 : -1);
      const at = (n) => (n / 5 - 0.5) * W;
      const lo = i === 0 ? -9000 : at(i);
      const hi = i === 4 ? 9000 : at(i + 1);
      const model = mat.move(-dy * SLANT, dy);
      // Dawn is the page they land on, so its own strip is already there.
      this.screenAt(this.screen("nvim", v), vp, i === 4 ? mat.id() : model, { clip: [lo, hi, SLANT] });
      if (i) {
        this.type.clear();
        this.type.rect(-W, -17 * CH, W * 2, 34 * CH, this.pal[v].purple);
        this.cells.draw(this.type, { vp, model, clip: [lo - 7, lo + 7, SLANT] });
      }
    });
    this.hudFive(t);
  }

  apps(t) {
    let k = 0;
    this.flights.forEach((f, i) => t >= f.at - 0.66 && (k = i));
    const f = this.flights[k];
    const s = this.stage;
    const side = k % 2 ? 1 : -1;
    const vp = camera(path([
      [f.at - 0.66, { ...s, zoom: 0.925 }],
      [f.at - 0.3, { y: 70, zoom: 0.8, yaw: 0.34 * side, pitch: 0.16 }, inOutCubic],
      [f.at + 0.12, { ...s, zoom: 0.885, yaw: 0.03 * side }, outCubic],
      [f.at + (k === TOUR.length - 1 ? 1.8 : 1.34), { ...s, zoom: 0.925 }, (x) => x],
    ], t));
    const model = mat.id();
    const p = ramp(t, f.at - 0.6, f.at - 0.02);
    if (p < 1) {
      const flip = { dir: [0.7071 * side, 0.7071], origin: [-1920 * side, -1088], length: 4100, block: [128, 128], width: 0.5, axis: "y", p: smooth(p) };
      this.cells.draw(f.from.bg, { vp, model, flip: { ...flip, side: 0 } });
      this.cells.draw(f.to.bg, { vp, model, flip: { ...flip, side: 1 } });
      this.cells.draw(f.ink, { vp, model, now: t, lift: [0, 0, 0, 1150] });
    } else {
      this.screenAt(f.to, vp, model);
    }
    const lit = t >= f.at - 0.3;
    if (!lit && k === 0) this.hudFive(t);
    else {
      const x = lit ? f : this.flights[k - 1];
      this.hud(t, {
        mode: x.app, tone: this.pal[x.variant].purple, since: x.at - 0.3, text: x.file, textSince: x.at - 0.24, fast: true, variant: x.variant,
      });
    }
  }

  contrast(t) {
    const last = this.flights[this.flights.length - 1];
    const { low } = this;
    const vp = camera(path([
      [41.7, { x: -300, y: 230, zoom: 1.1, pitch: 0.5, yaw: 0.2, roll: -0.16 }],
      [42.6, { x: -300, y: 230, zoom: 0.95, pitch: 0.5, yaw: 0.2, roll: -0.16 }, outCubic],
      [46.0, { x: 0, y: 120, zoom: 0.47, pitch: 0.12, yaw: 0, roll: 0 }, smooth],
      [47.25, { x: low.x, y: low.y + 8, zoom: 9, pitch: 0 }, inOutCubic],
      [48.0, { x: low.x, y: low.y + 8, zoom: 9.6, pitch: 0 }, (x) => x],
    ], t));
    if (t < 42.6) {
      const flat = camera({ ...this.stage, zoom: 0.925 });
      const p = ramp(t, 41.7, 42.5);
      const flip = { radial: true, dir: [1, 0], origin: [0, 0], length: 2300, block: [64, 64], width: 0.35, axis: "x", p, side: 0 };
      this.cells.draw(last.to.bg, { vp: flat, model: mat.id(), flip });
      this.cells.draw(last.to.ink, { vp: flat, model: mat.id(), flip });
    }
    const hush = t > 47.75 ? 0 : 1;
    this.cells.draw(this.pairBg, { vp, model: mat.id(), now: t, alpha: hush });
    this.cells.draw(this.pairInk, { vp, model: mat.id(), now: t, alpha: hush });
    if (!hush) return;
    const done = t >= 45.1;
    let n = 0;
    if (t > 42) {
      const { f, count } = this.pairBg;
      for (let i = 0; i < count; i++) if (f[i * 26 + 16] <= t) n++;
    }
    this.hud(t, {
      mode: "wcag aa", tone: this.pal.neon.cyan, since: 42,
      text: done ? "even the quietest one" : "every pair passes",
      textSince: done ? 45.1 : 42.1,
      right: `${n.toLocaleString("en-US")} pairs`, variant: null,
    });
  }

  wall(t) {
    const gx = W + 220;
    const gy = 34 * CH + 220;
    const u = t - CUT.wall;
    const p = path([
      [48.0, { x: -gx * 0.5, y: 0, zoom: 0.92 }],
      [49.4, { x: -gx * 0.9, y: gy * 0.05, zoom: 0.165, yaw: 0.34, pitch: 0.2, roll: -0.07 }, outExpo],
      [51.6, { x: gx * 1.2, y: -gy * 0.1, zoom: 0.2, yaw: -0.36, pitch: 0.24, roll: 0.06 }, inOutCubic],
      [53.2, { x: 0, y: 0, zoom: 0.078, yaw: 0, pitch: 0, roll: 0 }, inOutCubic],
      [54.0, { x: 0, y: 0, zoom: 0.004, yaw: 0, pitch: 0, roll: 0.5 }, inCubic],
    ], t);
    p.zoom *= 1 + 0.02 * Math.sin(u * 2);
    const vp = camera(p);
    const far = 1 + 0.9 * ramp(1 - p.zoom, 0.4, 0.8);
    VARIANTS.forEach((_, r) => {
      APPS.forEach((_, c) => {
        const app = (c + r * 5) % APPS.length;
        const s = this.screen(APPS[app], VARIANTS[(app + r) % 5]);
        const x = (c - (APPS.length - 1) / 2 + (r % 2 ? 0.25 : -0.25)) * gx;
        this.screenAt(s, vp, mat.move(x, (r - 2) * gy), { gain: far });
      });
    });
    const lines = [
      [49.5, "34 targets", this.pal.neon.purple], [50.5, "five variants", this.pal.neon.pink], [51.5, "one palette", this.pal.neon.cyan],
    ];
    const gone = inCubic(ramp(t, 53.0, 53.3));
    this.type.clear();
    lines.forEach(([at, text, tone], i) => {
      const k = outExpo(ramp(t, at, at + 0.35)) * (1 - gone);
      if (k <= 0) return;
      this.pill(text, 150, H / 2 - 260 + i * 260, 170, tone, this.pal.neon.bg, k);
    });
    this.cells.draw(this.type, { vp: flat(), model: mat.id() });
    if (t > CUT.lockup - 0.75) this.cells.draw(this.gather, { vp: camera({}), model: mat.move(...this.markAt), now: t, lift: [0, 0, 0, 500] });
  }

  get markAt() {
    return [340, -110];
  }

  /** A statusline segment: flat color, arrow edge. `k` opens it. */
  pill(text, x, y, em, tone, ink, k = 1) {
    const w = (text.length * 0.6 + 0.7) * em * k;
    const h = em * 1.2;
    this.type.rect(x - W, y - h / 2, W + w, h, tone);
    this.type.text("\ue0b0", x + w, y, em, tone);
    const n = Math.floor(text.length * k + 0.001);
    this.type.text(text.slice(0, n), x + em * 0.35, y, em, ink);
  }

  lockup(t) {
    const vp = camera({ zoom: 1 + 0.02 * smooth(ramp(t, 54, 60)) + 0.05 * kick(t, 54, 5) });
    const u = t - CUT.lockup;
    const bg = rgb(this.pal.neon.bg);
    // Traces shoot out from behind the mark, then loosen back into silk.
    this.threads(t - 60, vp, {
      snap: { at: 57 - 60, dur: 2.6, stagger: 0.3, back: true },
      draw: u < 1.2 ? { head: CUT.lockup - 60 - 0.05, tail: 99, stagger: 0.25, dur: 0.7 } : null,
      dim: 0.55,
    });
    const [mx, my] = this.markAt;
    const solid = ramp(t, 54.02, 54.4);
    this.wordmark.draw({ vp, x: mx, y: my, width: 2400, bg, halo: 26, wipe: smooth(solid) });
    if (solid < 1) this.cells.draw(this.gather, { vp, model: mat.move(mx, my), now: t, alpha: 1 - inCubic(solid) });
    const logo = mat.move(-1290, my + 10);
    this.logo.draw({ vp: mat.mul(vp, logo), time: t, bg, res: this.res, draw: { head: 54.05, tail: 999, stagger: 1, dur: 0.5 } });
    this.cells.draw(this.logoRings, { vp, model: logo, now: t });
    const url = "github.com/hyperb1iss/silkcircuit";
    const em = 88;
    const w = url.length * em * 0.6;
    const n = Math.floor(url.length * ramp(t, 55, 55.7));
    this.type.clear();
    if (n) this.type.rect(-w / 2 - 44, 330, (w + 88) * ramp(t, 55, 55.7), 128, this.pal.neon.bg_float);
    this.type.text(url.slice(0, n), -w / 2, 392, em, this.pal.neon.cyan);
    this.cells.draw(this.type, { vp, model: mat.id() });
  }

  // ── The statusline ────────────────────────────────────────────────────────

  hud(t, { mode, tone, since, text, color, textSince = since, right, variant, enter = -1, fast }) {
    const p = this.pal[variant ?? "neon"];
    const b = this.hudBatch.clear();
    const h = HUD;
    const em = 84;
    const y = H - h + (enter > 0 ? (1 - outExpo(ramp(t, enter, enter + 0.4))) * h : 0);
    const cy = y + h / 2;
    const ink = this.pal[variant ?? "neon"].bg;
    b.rect(0, y, W, h, p.bg_statusline);
    const w = (mode.length * 0.6 + mix(0.55, 1, outExpo(ramp(t, since, since + 0.3)))) * em;
    b.rect(0, y, w, h, tone);
    b.text("\ue0b0", w - 1, cy, h / 1.2, tone);
    b.text(mode, em * 0.5, cy, em, ink);
    const cps = fast ? 120 : 48;
    const n = Math.floor((t - textSince) * cps);
    const x = w + h * 0.5 + em * 0.55;
    const shown = text.slice(0, Math.max(0, n));
    const pen = b.text(shown, x, cy, em * 0.86, color ?? p.fg);
    if (n < text.length + 14) b.rect(pen + 6, cy - em * 0.5, em * 0.46, em, p.cyan);
    let edge = W - 70;
    if (variant) {
      const keys = ["purple", "pink", "cyan", "green", "yellow", "coral"];
      keys.reverse().forEach((k) => {
        edge -= 46;
        b.rect(edge, cy - 23, 46, 46, p[k]);
      });
      edge -= 50;
    }
    if (right) b.text(right, edge - right.length * em * 0.72 * 0.6, cy, em * 0.72, p.fg_dark);
    this.cells.draw(b, { vp: flat(), model: mat.id() });
  }

  hudFive(t) {
    const b = this.hudBatch.clear();
    const h = HUD;
    const em = 84;
    const y = H - h;
    const w = W / 5;
    for (let i = 4; i >= 0; i--) {
      const v = VARIANTS[i];
      const k = outExpo(ramp(t, 27.96 + i * 0.055, 28.4 + i * 0.055));
      if (k <= 0) continue;
      const tone = this.pal[v].purple;
      const right = w * (i + 1) * k;
      b.rect(0, y, right, h, tone);
      if (i < 4) b.text("\ue0b0", right - 1, y + h / 2, h / 1.2, tone);
      b.text(v, w * i * k + (i ? h * 0.5 : 0) + em * 0.5, y + h / 2, em, this.pal[v].bg);
    }
    this.cells.draw(b, { vp: flat(), model: mat.id() });
  }
}

/** Find the bordered windows on a screen, and mark the cells they cover. */
function floats({ cells, cols, rows }) {
  const at = (x, y) => cells[y * cols + x]?.[CHAR];
  const high = new Float32Array(cells.length);
  const boxes = [];
  for (let y0 = 0; y0 < rows; y0++) {
    for (let x0 = 0; x0 < cols; x0++) {
      if (at(x0, y0) !== "╭") continue;
      let x1 = x0 + 1;
      while (x1 < cols && at(x1, y0) !== "╮") x1++;
      let y1 = y0 + 1;
      while (y1 < rows && at(x0, y1) === "│") y1++;
      if (at(x0, y1) !== "╰" || at(x1, y1) !== "╯") continue;
      boxes.push([x0, y0, x1, y1]);
      for (let y = y0; y <= y1; y++) high.fill(1, y * cols + x0, y * cols + x1 + 1);
    }
  }
  return { high, boxes };
}
