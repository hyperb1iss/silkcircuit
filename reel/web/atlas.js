// Every glyph the film draws, rasterized once at twice the size it is read at.

const FAMILY = '"Reel Mono"';
const AW = 8192;
const AH = 4096;

export const CW = 32;
export const CH = 64;
const UP = 2;

const FACES = [
  ["Regular", "400", "normal"], ["Italic", "400", "italic"],
  ["Bold", "700", "normal"], ["BoldItalic", "700", "italic"], ["ExtraBold", "800", "normal"],
];

// Installed fonts are not always ready the first time a canvas asks for one, so
// load the files themselves.
export async function loadFonts() {
  await Promise.all(FACES.map(async ([file, weight, style]) => {
    const face = new FontFace("Reel Mono", `url(/fonts/JetBrainsMonoNerdFont-${file}.ttf)`, { weight, style });
    document.fonts.add(await face.load());
  }));
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `400 100px ${FAMILY}, serif`;
  const w = probe.measureText("i").width;
  if (Math.abs(w - 60) > 0.5) throw new Error(`the font did not load (i is ${w} wide)`);
}

export class Atlas {
  constructor(gl) {
    this.gl = gl;
    this.canvas = new OffscreenCanvas(AW, AH);
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(0, 0, AW, AH);
    this.ctx.fillStyle = "#fff";
    this.ctx.strokeStyle = "#fff";
    this.map = new Map();
    this.x = 0;
    this.y = 0;
    this.row = 0;
    // Solid fills skip the texture: a negative u marks them.
    this.solid = [-1, 0, -1, 0];
  }

  /** Reserve a tile and paint it. Units inside `paint` are atlas pixels. */
  #tile(w, h, up, pad, paint) {
    const tw = Math.ceil(w * up + pad * 2);
    const th = Math.ceil(h * up + pad * 2);
    if (this.x + tw > AW) {
      this.x = 0;
      this.y += this.row;
      this.row = 0;
    }
    if (this.y + th > AH) throw new Error("glyph atlas is full");
    const { x, y, ctx } = this;
    ctx.save();
    ctx.beginPath();
    // A dry margin, so no tile leaks into its neighbor when it is sampled small.
    ctx.rect(x + 4, y + 4, tw - 8, th - 8);
    ctx.clip();
    ctx.translate(x + pad, y + pad);
    paint(ctx);
    ctx.restore();
    this.x += tw;
    this.row = Math.max(this.row, th);
    this.dirty = true;
    return {
      uv: [x / AW, y / AH, (x + tw) / AW, (y + th) / AH],
      pad: pad / up,
      w: tw / up,
      h: th / up,
    };
  }

  /** A terminal cell glyph. The quad comes back relative to the cell center. */
  cell(ch, bold, italic) {
    const key = `${bold ? "b" : ""}${italic ? "i" : ""}|${ch}`;
    let g = this.map.get(key);
    if (g) return g;
    const cp = ch.codePointAt(0);
    const w = CW * UP;
    const h = CH * UP;
    const icon = (cp >= 0xe000 && cp <= 0xf8ff) || cp >= 0xf0000;
    const drawn = shape(cp);
    const wide = !drawn && (icon || cp > 0x2e80);
    const pad = 16;
    const t = this.#tile(wide ? CW * 2 : CW, CH, UP, pad, (c) => {
      if (drawn) return drawn(c, w, h);
      const size = (w / 0.6) * 1;
      c.font = `${italic ? "italic " : ""}${bold ? 700 : 400} ${size}px ${FAMILY}`;
      c.textBaseline = "alphabetic";
      const base = h * 0.5 + size * 0.36;
      if (!icon) return c.fillText(ch, 0, base);
      const m = c.measureText(ch);
      const gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
      const gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const k = Math.min(1, (w * 1.42) / gw, (h * 0.74) / gh);
      c.translate(w * 0.62 - ((gw / 2) - m.actualBoundingBoxLeft) * k, h / 2 + ((gh / 2) - m.actualBoundingBoxDescent) * k);
      c.scale(k, k);
      c.fillText(ch, 0, 0);
    });
    g = { uv: t.uv, quad: [-CW / 2 - t.pad, -CH / 2 - t.pad, t.w, t.h] };
    this.map.set(key, g);
    return g;
  }

  /** A line under a cell: 1 plain, 2 double, 3 curl, 4 dotted, 5 dashed. */
  under(kind) {
    const key = `u${kind}`;
    let g = this.map.get(key);
    if (g) return g;
    const w = CW * UP;
    const h = CH * UP;
    const t = this.#tile(CW, CH, UP, 0, (c) => {
      const y = h * 0.9;
      c.lineWidth = 4.5;
      c.beginPath();
      if (kind === 3) {
        for (let x = -4; x <= w + 4; x += 1) c.lineTo(x, y + Math.sin((x / w) * Math.PI * 4) * 5);
      } else {
        if (kind === 4) c.setLineDash([4, 4]);
        if (kind === 5) c.setLineDash([16, 16]);
        c.moveTo(0, y);
        c.lineTo(w, y);
        if (kind === 2) {
          c.moveTo(0, y - 9);
          c.lineTo(w, y - 9);
        }
      }
      c.stroke();
    });
    g = { uv: t.uv, quad: [-CW / 2, -CH / 2, t.w, t.h] };
    this.map.set(key, g);
    return g;
  }

  /** A display letter, drawn at `EM` pixels and scaled by whoever places it. */
  letter(ch) {
    const key = `d|${ch}`;
    let g = this.map.get(key);
    if (g) return g;
    const em = 340;
    const w = em * 0.6;
    const t = this.#tile(w, em * 1.2, 1, 24, (c) => {
      if (ch === "\ue0b0") {
        // Starts early so it overlaps the segment it closes instead of meeting it.
        c.beginPath();
        c.moveTo(-18, 0);
        c.lineTo(0, 0);
        c.lineTo(w, em * 0.6);
        c.lineTo(0, em * 1.2);
        c.lineTo(-18, em * 1.2);
        c.fill();
        return;
      }
      c.font = `800 ${em}px ${FAMILY}`;
      c.textBaseline = "alphabetic";
      c.fillText(ch, 0, em * 0.96);
    });
    g = { uv: t.uv, quad: [(-w / 2 - 24) / em, (-em * 0.6 - 24) / em, t.w / em, t.h / em], adv: 0.6 };
    this.map.set(key, g);
    return g;
  }

  /** A via: the ring a circuit trace ends on. */
  ring() {
    let g = this.map.get("ring");
    if (g) return g;
    const r = 100;
    const t = this.#tile(r * 2, r * 2, 1, 24, (c) => {
      c.lineWidth = 46;
      c.beginPath();
      c.arc(r, r, r - 23, 0, 7);
      c.stroke();
    });
    g = { uv: t.uv, quad: [-(r + 24) / r, -(r + 24) / r, t.w / r, t.h / r] };
    this.map.set("ring", g);
    return g;
  }

  upload() {
    if (!this.dirty) return;
    const { gl } = this;
    const px = this.ctx.getImageData(0, 0, AW, AH).data;
    const one = new Uint8Array(AW * AH);
    for (let i = 0; i < one.length; i++) one[i] = px[i * 4];
    this.tex ??= gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, AW, AH, 0, gl.RED, gl.UNSIGNED_BYTE, one);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.dirty = false;
  }
}

// ── Shapes a terminal draws itself ──────────────────────────────────────────
//
// Fonts cut these for their own line height. Drawing them to the cell is what
// keeps borders joined and block graphs solid.

const LIGHT = 1;
const HEAVY = 2;
const DOUBLE = 3;

// Arms as [left, up, right, down].
const BOX = {
  "─": [1, 0, 1, 0], "━": [2, 0, 2, 0], "│": [0, 1, 0, 1], "┃": [0, 2, 0, 2],
  "┌": [0, 0, 1, 1], "┐": [1, 0, 0, 1], "└": [0, 1, 1, 0], "┘": [1, 1, 0, 0],
  "├": [0, 1, 1, 1], "┤": [1, 1, 0, 1], "┬": [1, 0, 1, 1], "┴": [1, 1, 1, 0], "┼": [1, 1, 1, 1],
  "┏": [0, 0, 2, 2], "┓": [2, 0, 0, 2], "┗": [0, 2, 2, 0], "┛": [2, 2, 0, 0],
  "┣": [0, 2, 2, 2], "┫": [2, 2, 0, 2], "┳": [2, 0, 2, 2], "┻": [2, 2, 2, 0], "╋": [2, 2, 2, 2],
  "═": [3, 0, 3, 0], "║": [0, 3, 0, 3],
  "╴": [1, 0, 0, 0], "╵": [0, 1, 0, 0], "╶": [0, 0, 1, 0], "╷": [0, 0, 0, 1],
  "╸": [2, 0, 0, 0], "╹": [0, 2, 0, 0], "╺": [0, 0, 2, 0], "╻": [0, 0, 0, 2],
  "┠": [0, 2, 1, 2], "┨": [1, 2, 0, 2], "┝": [0, 1, 2, 1], "┥": [2, 1, 0, 1],
};
const ROUND = { "╭": [1, 1], "╮": [-1, 1], "╰": [1, -1], "╯": [-1, -1] };
const DASHED = { "┄": [3, 0], "┈": [4, 0], "╌": [2, 0], "┆": [3, 1], "┊": [4, 1], "╎": [2, 1], "┅": [3, 0], "┇": [3, 1] };
const DOTS = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [0, 3], [1, 3]];

function shape(cp) {
  const ch = String.fromCodePoint(cp);
  const thin = 4;
  const thick = 9;
  if (BOX[ch]) {
    return (c, w, h) => {
      const [l, u, r, d] = BOX[ch];
      const arm = (kind, x0, y0, x1, y1) => {
        if (!kind) return;
        const t = kind === HEAVY ? thick : thin;
        const flat = y0 === y1;
        const offs = kind === DOUBLE ? [-6, 6] : [0];
        for (const o of offs) {
          if (flat) c.fillRect(Math.min(x0, x1) - t / 2, y0 + o - t / 2, Math.abs(x1 - x0) + t / 2, t);
          else c.fillRect(x0 + o - t / 2, Math.min(y0, y1) - t / 2, t, Math.abs(y1 - y0) + t / 2);
        }
      };
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      arm(l, 0, h / 2, w / 2, h / 2);
      if (r) arm(r, w / 2, h / 2, w + 4, h / 2);
      arm(u, w / 2, 0, w / 2, h / 2);
      if (d) arm(d, w / 2, h / 2, w / 2, h + 4);
    };
  }
  if (ROUND[ch]) {
    return (c, w, h) => {
      const [sx, sy] = ROUND[ch];
      const r = w / 2;
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.lineWidth = thin;
      c.beginPath();
      c.moveTo(w / 2, h / 2 + sy * h);
      c.lineTo(w / 2, h / 2 + sy * r);
      c.quadraticCurveTo(w / 2, h / 2, w / 2 + sx * r, h / 2);
      c.lineTo(w / 2 + sx * w, h / 2);
      c.stroke();
    };
  }
  if (DASHED[ch]) {
    return (c, w, h) => {
      const [n, vertical] = DASHED[ch];
      const len = vertical ? h : w;
      const part = len / n;
      for (let i = 0; i < n; i++) {
        const at = part * i + part * 0.2;
        if (vertical) c.fillRect(w / 2 - thin / 2, at, thin, part * 0.6);
        else c.fillRect(at, h / 2 - thin / 2, part * 0.6, thin);
      }
    };
  }
  if (cp >= 0x2800 && cp <= 0x28ff) {
    return (c, w, h) => {
      for (let i = 0; i < 8; i++) {
        if (!((cp - 0x2800) & (1 << i))) continue;
        const [x, y] = DOTS[i];
        c.beginPath();
        c.arc(w * (0.25 + 0.5 * x), h * (0.125 + 0.25 * y), w * 0.135, 0, 7);
        c.fill();
      }
    };
  }
  if (cp >= 0x2580 && cp <= 0x259f) {
    return (c, w, h) => {
      const r = (x0, y0, x1, y1) => c.fillRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h);
      const n = cp - 0x2580;
      if (n === 0) return r(0, 0, 1, 0.5);
      if (n <= 8) return r(0, 1 - n / 8, 1, 1);
      if (n <= 15) return r(0, 0, 1 - (n - 8) / 8, 1);
      if (n === 16) return r(0.5, 0, 1, 1);
      if (n <= 19) {
        c.globalAlpha = (n - 16) / 4;
        return r(0, 0, 1, 1);
      }
      if (n === 20) return r(0, 0, 1, 1 / 8);
      if (n === 21) return r(7 / 8, 0, 1, 1);
      const quads = [[2], [3], [0], [0, 2, 3], [0, 3], [0, 1, 2], [0, 1, 3], [1], [1, 2], [1, 2, 3]][n - 22];
      for (const q of quads) r((q % 2) * 0.5, q < 2 ? 0 : 0.5, (q % 2) * 0.5 + 0.5, q < 2 ? 0.5 : 1);
    };
  }
  const poly = (...pts) => (c, w, h) => {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x * w, y * h);
    c.fill();
  };
  const line = (...pts) => (c, w, h) => {
    c.lineWidth = thin;
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x * w, y * h);
    c.stroke();
  };
  switch (cp) {
    case 0xe0b0: return poly([0, 0], [1, 0.5], [0, 1]);
    case 0xe0b1: return line([0, 0], [1, 0.5], [0, 1]);
    case 0xe0b2: return poly([1, 0], [0, 0.5], [1, 1]);
    case 0xe0b3: return line([1, 0], [0, 0.5], [1, 1]);
    case 0xe0b8: return poly([0, 0], [1, 1], [0, 1]);
    case 0xe0ba: return poly([1, 0], [1, 1], [0, 1]);
    case 0xe0bc: return poly([0, 0], [1, 0], [0, 1]);
    case 0xe0be: return poly([0, 0], [1, 0], [1, 1]);
    case 0xe0b4: return (c, w, h) => {
      c.beginPath();
      c.ellipse(0, h / 2, w, h / 2, 0, -Math.PI / 2, Math.PI / 2);
      c.fill();
    };
    case 0xe0b6: return (c, w, h) => {
      c.beginPath();
      c.ellipse(w, h / 2, w, h / 2, 0, Math.PI / 2, (Math.PI * 3) / 2);
      c.fill();
    };
  }
  return null;
}
