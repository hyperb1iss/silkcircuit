// Contact prints of captured screens, for eyes only.
//
//   bun look.ts OUT_DIR nvim-neon lsd-dawn ...     stills
//   bun look.ts OUT_DIR live:1.9 live:3.2 ...      moments of the live take

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright-core"
import type { Cell } from "./terminal"

const [out, ...names] = Bun.argv.slice(2)
const DATA = join(import.meta.dir, "../data")
mkdirSync(out, { recursive: true })

const load = (name: string) => {
  if (!name.startsWith("live:")) return JSON.parse(readFileSync(join(DATA, `stills/${name}.json`), "utf8"))
  const live = JSON.parse(readFileSync(join(DATA, "live/nvim.json"), "utf8"))
  const at = Number(name.slice(5))
  const cells: Cell[] = live.frames[0].cells
  let cursor = live.frames[0].cursor
  for (const frame of live.frames) {
    if (frame.t > at) break
    for (const [i, ...cell] of frame.diff ?? []) cells[i] = cell as Cell
    cursor = frame.cursor
  }
  return { ...live, cells, cursor }
}

const face = (file: string, weight: number, style: string) => {
  const data = readFileSync(join(homedir(), "Library/Fonts", file)).toString("base64")
  return `@font-face{font-family:T;font-weight:${weight};font-style:${style};src:url(data:font/ttf;base64,${data})}`
}
const css = [
  face("JetBrainsMonoNerdFontMono-Regular.ttf", 400, "normal"),
  face("JetBrainsMonoNerdFontMono-Bold.ttf", 700, "normal"),
  face("JetBrainsMonoNerdFontMono-Italic.ttf", 400, "italic"),
  face("JetBrainsMonoNerdFontMono-BoldItalic.ttf", 700, "italic"),
].join("")

const profile = mkdtempSync(join(tmpdir(), "look-"))
const browser = await chromium.launchPersistentContext(profile, { channel: "chrome", headless: true })
const page = await browser.newPage()
await page.setContent(`<style>${css}</style><canvas id=c></canvas>`)
await page.evaluate(() =>
  Promise.all(["400", "700", "italic 400", "italic 700"].map((f) => document.fonts.load(`${f} 20px T`))),
)
for (const name of names) {
  const png = await page.evaluate((screen: any) => {
    const [w, h] = [12, 24]
    const c = document.getElementById("c") as HTMLCanvasElement
    c.width = screen.cols * w
    c.height = screen.rows * h
    const g = c.getContext("2d")!
    const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`
    g.textBaseline = "middle"
    screen.cells.forEach((cell: any, i: number) => {
      g.fillStyle = hex(cell[2])
      g.fillRect((i % screen.cols) * w, Math.floor(i / screen.cols) * h, w, h)
    })
    screen.cells.forEach(([ch, fg, , style, , ul, ulColor]: any, i: number) => {
      const [x, y] = [(i % screen.cols) * w, Math.floor(i / screen.cols) * h]
      g.fillStyle = hex(fg)
      g.font = `${style & 2 ? "italic " : ""}${style & 1 ? 700 : 400} 20px T`
      if (ch.trim()) g.fillText(ch, x, y + h / 2 + 1)
      if (ul) {
        g.strokeStyle = hex(ulColor < 0 ? fg : ulColor)
        g.lineWidth = 1.5
        g.beginPath()
        for (let k = 0; k <= w; k++) {
          const dy = ul === 3 ? Math.sin((k / w) * Math.PI * 2) * 1.6 : 0
          g.lineTo(x + k, y + h - 2.5 + dy)
        }
        g.stroke()
      }
      if (style & 8) g.fillRect(x, y + h / 2, w, 1.5)
    })
    const [cx, cy, visible, shape] = screen.cursor
    if (visible) {
      g.fillStyle = "#ffffffaa"
      g.fillRect(cx * w, cy * h, shape === "bar" ? 2 : w, h)
    }
    return c.toDataURL("image/png").split(",")[1]
  }, load(name))
  writeFileSync(join(out, `${name.replace(":", "-")}.png`), Buffer.from(png, "base64"))
}
await browser.close()
rmSync(profile, { recursive: true, force: true })
