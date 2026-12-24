// What has to hold before a capture goes in the reel.

import { readFileSync, readdirSync } from "node:fs"
import { homedir, hostname, userInfo } from "node:os"
import { join } from "node:path"
import type { Cell } from "./terminal"

const rows = (cells: Cell[], cols: number) => {
  const out: string[] = []
  for (let i = 0; i < cells.length; i += cols) {
    out.push(cells.slice(i, i + cols).map((cell) => cell[0]).join(""))
  }
  return out
}

export function check(data: string, variants: string[]) {
  const problems: string[] = []
  const { username } = userInfo()
  const host = hostname().replace(/\.local$/, "")
  const banned = [username, host, homedir(), "/Users/", "/private/", "/var/folders", "/tmp/", "reel-"]
  const private_ = (where: string, lines: string[]) => {
    const text = lines.join("\n")
    for (const word of banned) {
      if (text.toLowerCase().includes(word.toLowerCase())) problems.push(`${where}: contains a private string (${banned.indexOf(word)})`)
    }
    for (const [email] of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) {
      if (email !== "silkcircuit@example.com") problems.push(`${where}: an email address`)
    }
    for (const [ip] of text.matchAll(/\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+(?:\.\d+)?\b/g)) {
      problems.push(`${where}: an address (${ip.length} characters)`)
    }
  }

  const stills = readdirSync(join(data, "stills")).filter((name) => name.endsWith(".json"))
  const hero: string[] = []
  for (const name of stills) {
    const still = JSON.parse(readFileSync(join(data, "stills", name), "utf8"))
    if (still.cells.length !== still.cols * still.rows) problems.push(`${name}: ${still.cells.length} cells`)
    const lines = rows(still.cells, still.cols)
    private_(name, lines)
    if (still.app === "nvim") hero.push(JSON.stringify([lines, still.cursor]))
  }
  if (hero.length === variants.length && new Set(hero).size !== 1) {
    problems.push("the nvim stills do not show the same characters")
  }

  const live = JSON.parse(readFileSync(join(data, "live/nvim.json"), "utf8"))
  const cells: Cell[] = live.frames[0].cells.map((cell: Cell) => [...cell])
  let last = -1
  for (const frame of live.frames) {
    if (frame.t < last) problems.push(`live: time runs backwards at ${frame.t}`)
    last = frame.t
    for (const [at, ...cell] of frame.diff ?? []) cells[at] = cell as Cell
    private_(`live at ${frame.t}`, rows(cells, live.cols))
  }
  const neon = JSON.parse(readFileSync(join(data, "stills/nvim-neon.json"), "utf8"))
  const drift = neon.cells.filter((cell: Cell, i: number) => cell.some((v, k) => v !== cells[i][k])).length
  if (drift) problems.push(`the live take ends ${drift} cells away from nvim-neon`)

  const { variants: sets, minimum } = JSON.parse(readFileSync(join(data, "pairs.json"), "utf8"))
  let count = 0
  let worst = Infinity
  for (const { pairs } of Object.values<any>(sets)) {
    for (const pair of pairs) {
      count += 1
      worst = Math.min(worst, pair[4])
    }
  }
  if (worst < minimum) problems.push(`a color pair measures ${worst}`)

  console.log(`  ${stills.length} stills, ${live.frames.length} live frames, ${count} pairs (lowest ${worst}:1)`)
  if (problems.length) {
    console.error([...new Set(problems)].map((line) => `  PROBLEM ${line}`).join("\n"))
    process.exit(1)
  }
  console.log("  checks pass")
}

if (import.meta.main) {
  check(join(import.meta.dir, "../data"), ["neon", "vibrant", "soft", "glow", "dawn"])
}
