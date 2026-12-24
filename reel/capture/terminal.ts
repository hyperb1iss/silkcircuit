// A terminal with no window: runs a program in a real PTY, answers what it
// asks, and turns its output into cells with final colors.

import { readFileSync } from "node:fs"
import xterm from "@xterm/headless"

export const COLS = 120
export const ROWS = 34

export type Cell = [
  ch: string,
  fg: number,
  bg: number,
  style: number,
  width: number,
  ul: number,
  ulColor: number,
]
export type Cursor = [x: number, y: number, visible: boolean, shape: string]
export type Screen = { cells: Cell[]; cursor: Cursor }
export type Chunk = { t: number; data: Uint8Array }

const NAMES = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"]

export class Palette {
  readonly colors: Record<string, number> = {}
  private ansi: number[]

  constructor(root: string, readonly variant: string) {
    const file = `${root}/palette/silkcircuit-${variant}.json`
    const json = JSON.parse(readFileSync(file, "utf8"))
    for (const [role, value] of Object.entries<any>(json.colors)) {
      this.colors[role] = parseInt(value.hex.slice(1), 16)
    }
    this.ansi = [
      ...NAMES.map((name) => this.need(`terminal_${name}`)),
      ...NAMES.map((name) => this.need(`terminal_bright_${name}`)),
    ]
  }

  need(role: string): number {
    const value = this.colors[role]
    if (value === undefined) throw new Error(`no ${role} in the ${this.variant} palette`)
    return value
  }

  index(i: number): number {
    if (i < 16) return this.ansi[i]
    if (i >= 232) {
      const level = 8 + (i - 232) * 10
      return (level << 16) | (level << 8) | level
    }
    const step = (n: number) => (n === 0 ? 0 : 55 + n * 40)
    const n = i - 16
    return (
      (step(Math.floor(n / 36)) << 16) | (step(Math.floor(n / 6) % 6) << 8) | step(n % 6)
    )
  }
}

const mix = (a: number, b: number, k: number) => {
  const part = (shift: number) =>
    Math.round(((a >> shift) & 255) * k + ((b >> shift) & 255) * (1 - k)) << shift
  return part(16) | part(8) | part(0)
}

const oscColor = (value: number) => {
  const part = (shift: number) => ((value >> shift) & 255).toString(16).padStart(2, "0").repeat(2)
  return `rgb:${part(16)}/${part(8)}/${part(0)}`
}

export class Terminal {
  private term: any
  private shape = "block"
  synced = false

  constructor(readonly palette: Palette, reply: (data: string) => void = () => {}) {
    this.term = new (xterm as any).Terminal({
      cols: COLS,
      rows: ROWS,
      scrollback: 0,
      allowProposedApi: true,
    })
    this.term.onData(reply)
    const { parser } = this.term
    const answer = (code: number, value: number) =>
      parser.registerOscHandler(code, (data: string) => {
        if (data === "?") reply(`\x1b]${code};${oscColor(value)}\x1b\\`)
        return true
      })
    answer(10, palette.need("fg"))
    answer(11, palette.need("bg"))
    answer(12, palette.need("fg"))
    parser.registerCsiHandler({ intermediates: " ", final: "q" }, (params: number[]) => {
      this.shape = ["block", "block", "block", "underline", "underline", "bar", "bar"][params[0]] ?? "block"
      return false
    })
    const sync = (on: boolean) => (params: number[]) => {
      if (params.includes(2026)) this.synced = on
      return false
    }
    parser.registerCsiHandler({ prefix: "?", final: "h" }, sync(true))
    parser.registerCsiHandler({ prefix: "?", final: "l" }, sync(false))
  }

  write(data: Uint8Array | string): Promise<void> {
    return new Promise((resolve) => this.term.write(data, resolve))
  }

  text(): string[] {
    const buffer = this.term.buffer.active
    return Array.from({ length: ROWS }, (_, y) =>
      buffer.getLine(buffer.baseY + y).translateToString(false),
    )
  }

  screen(): Screen {
    const buffer = this.term.buffer.active
    const cells: Cell[] = []
    for (let y = 0; y < ROWS; y++) {
      const line = buffer.getLine(buffer.baseY + y)
      for (let x = 0; x < COLS; x++) cells.push(this.cell(line.getCell(x)))
    }
    const visible = !this.term._core.coreService.isCursorHidden
    const x = Math.min(buffer.cursorX, COLS - 1)
    return { cells, cursor: [x, buffer.cursorY, visible, this.shape] }
  }

  private cell(cell: any): Cell {
    const { palette } = this
    const color = (rgb: boolean, plain: boolean, value: number, fallback: string) =>
      plain ? palette.need(fallback) : rgb ? value : palette.index(value)

    let fg = color(cell.isFgRGB(), cell.isFgDefault(), cell.getFgColor(), "fg")
    let bg = color(cell.isBgRGB(), cell.isBgDefault(), cell.getBgColor(), "bg")
    if (cell.isInverse()) [fg, bg] = [bg, fg]
    if (cell.isDim()) fg = mix(fg, bg, 0.5)

    const width = cell.getWidth()
    let ch = width === 0 ? "" : cell.getChars() || " "
    if (cell.isInvisible()) ch = " "

    const style =
      (cell.isBold() ? 1 : 0) |
      (cell.isItalic() ? 2 : 0) |
      (cell.isDim() ? 4 : 0) |
      (cell.isStrikethrough() ? 8 : 0)

    let ul = 0
    let ulColor = -1
    if (cell.isUnderline()) {
      ul = cell.getUnderlineStyle() || 1
      if (!cell.isUnderlineColorDefault()) {
        const value = cell.getUnderlineColor()
        ulColor = cell.isUnderlineColorRGB() ? value : palette.index(value)
      }
    }
    return [ch, fg, bg, style, width, ul, ulColor]
  }
}

export type Key = { t: number; keys: string }

// One program, one PTY. `t` everywhere is milliseconds since `mark()`.
export class Session {
  readonly term: Terminal
  readonly chunks: Chunk[] = []
  private proc: any
  private origin = performance.now()
  private last = performance.now()
  private pending: Promise<void> = Promise.resolve()
  exited = false

  constructor(palette: Palette, argv: string[], cwd: string, env: Record<string, string>) {
    this.term = new Terminal(palette, (data) => this.send(data))
    this.proc = Bun.spawn(argv, {
      cwd,
      env,
      terminal: {
        cols: COLS,
        rows: ROWS,
        data: (_: unknown, data: Uint8Array) => {
          const copy = new Uint8Array(data)
          this.last = performance.now()
          this.chunks.push({ t: this.last - this.origin, data: copy })
          this.pending = this.pending.then(() => this.term.write(copy))
        },
      },
    } as any)
    this.proc.exited.then(() => (this.exited = true))
  }

  send(data: string) {
    if (!this.exited) this.proc.terminal.write(data)
  }

  // Everything before this point is setup; the take starts now.
  mark(): number {
    this.origin = performance.now()
    this.chunks.length = 0
    return this.origin
  }

  async play(keys: Key[]) {
    for (const key of keys) {
      const wait = this.origin + key.t - performance.now()
      if (wait > 0) await Bun.sleep(wait)
      this.send(key.keys)
    }
  }

  async until(seconds: number) {
    const wait = this.origin + seconds * 1000 - performance.now()
    if (wait > 0) await Bun.sleep(wait)
  }

  // Quiet for `quiet` ms, or `limit` ms in total.
  async settle(quiet = 400, limit = 10000) {
    const start = performance.now()
    while (performance.now() - start < limit) {
      if (performance.now() - Math.max(this.last, start) > quiet) break
      await Bun.sleep(25)
    }
    await this.pending
  }

  async waitFor(what: RegExp, limit = 60000) {
    const start = performance.now()
    while (performance.now() - start < limit) {
      await this.pending
      if (what.test(this.term.text().join("\n"))) return
      if (this.exited) break
      await Bun.sleep(50)
    }
    throw new Error(`never saw ${what}\n${this.term.text().join("\n")}`)
  }

  async screen(): Promise<Screen> {
    await this.pending
    return this.term.screen()
  }

  async close() {
    if (this.exited) return
    this.proc.kill("SIGTERM")
    await Promise.race([this.proc.exited, Bun.sleep(1500)])
    if (!this.exited) this.proc.kill("SIGKILL")
    await this.proc.exited
  }
}

// Turn a recorded take into frames on its own clock. Output that arrives in
// one burst is one frame, and a frame never lands inside a synchronized update.
export async function replay(palette: Palette, before: Screen, setup: Chunk[], take: Chunk[]) {
  const term = new Terminal(palette)
  for (const chunk of setup) await term.write(chunk.data)
  const frames: any[] = [{ t: 0, cells: before.cells, cursor: before.cursor }]
  let shown = before
  for (let i = 0; i < take.length; i++) {
    await term.write(take[i].data)
    const next = take[i + 1]
    if (term.synced || (next && next.t - take[i].t < 4)) continue
    const now = term.screen()
    const diff: any[] = []
    now.cells.forEach((cell, at) => {
      const old = shown.cells[at]
      if (cell.some((value, k) => value !== old[k])) diff.push([at, ...cell])
    })
    const moved = now.cursor.some((value, k) => value !== shown.cursor[k])
    if (!diff.length && !moved) continue
    frames.push({ t: +(take[i].t / 1000).toFixed(4), diff, cursor: now.cursor })
    shown = now
  }
  return { frames, final: shown }
}
