import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { check } from "./check"
import { pairs } from "./pairs"
import { HERE, ROOT, Sandbox, rustSource } from "./sandbox"
import { COLS, Palette, ROWS, type Screen, Session, replay } from "./terminal"

const DATA = join(HERE, "../data")
const VARIANTS = ["neon", "vibrant", "soft", "glow", "dawn"]
const SHELL = ["/bin/zsh", "--no-globalrcs", "-i"]
const ENTER = "\r"
const DOWN = "\x1b[B"
const ESC = "\x1b"

function save(path: string, value: unknown) {
  const file = join(DATA, path)
  mkdirSync(join(file, ".."), { recursive: true })
  writeFileSync(`${file}.part`, JSON.stringify(value))
  renameSync(`${file}.part`, file)
}

class Camera {
  readonly palette: Palette

  constructor(readonly box: Sandbox) {
    this.palette = new Palette(ROOT, box.variant)
  }

  open(argv: string[], env: Record<string, string> = {}): Session {
    return new Session(this.palette, argv, this.box.work, { ...this.box.env, ...env })
  }

  still(app: string, screen: Screen) {
    const { variant } = this.box
    save(`stills/${app}-${variant}.json`, {
      app,
      variant,
      cols: COLS,
      rows: ROWS,
      bg: this.palette.need("bg"),
      ...screen,
    })
    console.log(`  ${app}-${variant}`)
  }

  // Run commands at a real prompt and film where they leave the screen.
  async shell(app: string, commands: string[], keep = /./) {
    const s = this.open(SHELL)
    try {
      await s.settle(500)
      s.send(`clear${ENTER}`)
      await s.settle(300)
      for (const command of commands) {
        s.send(command + ENTER)
        await s.settle(700)
        await s.waitFor(/➤\s*$/, 15000)
      }
      await s.waitFor(keep, 2000)
      this.still(app, await s.screen())
    } finally {
      await s.close()
    }
  }
}

// ── Neovim: one scripted session, five ways ─────────────────────────────────

// Slightly uneven, the way fingers are, and the same every run.
function type(text: string, start: number, end: number) {
  let seed = 7
  const gaps = [...text].map((ch) => {
    seed = (seed * 16807) % 2147483647
    return (ch === " " ? 1.25 : 1) * (0.7 + (seed % 1000) / 1600)
  })
  const total = gaps.reduce((sum, gap) => sum + gap, 0)
  let at = start
  return [...text].map((ch, i) => {
    const key = { t: at, keys: ch }
    at += (gaps[i] / total) * (end - start)
    return key
  })
}

const TAKE = [
  { t: 60, keys: "o" },
  ...type("if turns as i32 % 2 == 0 {", 160, 1700),
  { t: 1720, keys: ENTER },
  ...type("thread", 1780, 1960),
  { t: 1970, keys: "." },
  ...[2400, 2600, 2800, 3000].map((t) => ({ t, keys: DOWN })),
  { t: 3480, keys: ENTER },
  { t: 3620, keys: ENTER },
  { t: 3700, keys: "}" },
  { t: 3820, keys: "\x13" },
  { t: 3990, keys: " " },
  { t: 4000, keys: "e" },
  // Up to the patterns folder, open it, and down through what is inside.
  ...[4460, 4570, 4680, 4790, 4900].map((t) => ({ t, keys: "k" })),
  { t: 5080, keys: ENTER },
  ...[5330, 5460, 5590].map((t) => ({ t, keys: "j" })),
  { t: 5800, keys: "\x17l" },
  { t: 5990, keys: " " },
  { t: 6000, keys: "f" },
  { t: 6300, keys: DOWN },
  { t: 6400, keys: DOWN },
  { t: 6560, keys: "t" },
  { t: 6700, keys: "r" },
  { t: 8000, keys: ESC },
  { t: 8240, keys: "j" },
  { t: 8400, keys: "V" },
  ...Array.from({ length: 6 }, (_, i) => ({ t: 8540 + i * 120, keys: "k" })),
]

const MARKS = [
  { t: 0, name: "typing" },
  { t: 2, name: "completion" },
  { t: 4, name: "tree" },
  { t: 6, name: "finder" },
  { t: 8, name: "selection" },
]

const DOCS = /Pulls the thread taut/
const PREVIEW = /copper with a color/

async function nvim(camera: Camera) {
  const file = join(camera.box.work, "src/loom.rs")
  const lines = readFileSync(file, "utf8").split("\n")
  const line = lines.findIndex((text) => text.includes("thread.angle = turns")) + 1
  const typed = ["if turns as i32 % 2 == 0 {", "    thread.settle();", "}"]
  const wanted = lines.toSpliced(line, 0, ...typed.map((text) => `            ${text}`)).join("\n")

  const s = camera.open(["nvim", "src/loom.rs"], { RUST_SRC_PATH: await rustSource() })
  try {
    // Warm means the server has indexed, checked, and reported the one
    // warning this file really has, and has answered a completion and drawn
    // its docs once. The first docs page is far slower than the rest.
    await s.waitFor(/󰀪 1.*✓/, 120000)
    await s.settle(1500, 20000)
    const home = `:keepjumps normal! ${line - 14}Gzt${line}G^${ENTER}`
    s.send(home)
    await s.waitFor(/unused variable/, 5000)
    s.send("othread.")
    await s.waitFor(/settle\(\)/, 20000)
    for (let i = 0; i < 4; i++) {
      s.send(DOWN)
      await s.settle(250)
    }
    await s.waitFor(DOCS, 10000)
    s.send(ESC)
    await s.settle(400)
    s.send(`${ESC}:silent undo${ENTER}`)
    await s.settle(400)
    s.send(home)
    await s.waitFor(/unused variable/, 5000)
    await s.settle(1200)

    const setup = [...s.chunks]
    const before = await s.screen()
    s.mark()
    const playing = s.play(TAKE)
    // The keys land on a clock, so a slow menu would type nonsense. These say
    // whether this take is the one that was scripted.
    const see = async (seconds: number, what: RegExp) => {
      await s.until(seconds)
      const screen = await s.screen()
      if (!what.test(s.term.text().join("\n"))) throw new Error(`no ${what} on screen at ${seconds} s`)
      return screen
    }
    await see(3.2, DOCS)
    await see(6.95, PREVIEW)
    const finder = await see(7.9, PREVIEW)
    await playing
    await s.until(10.2)
    const take = [...s.chunks]
    const got = readFileSync(file, "utf8")
    if (got !== wanted) throw new Error(`the take typed something else:\n${got.split("\n").slice(line, line + 5).join("\n")}`)

    await s.settle(1200, 8000)
    const end = await s.screen()
    if (camera.box.variant === "neon") {
      const { frames, final } = await replay(camera.palette, before, setup, take)
      if (JSON.stringify(final) !== JSON.stringify(end)) throw new Error("the take was still moving at the end")
      save("live/nvim.json", {
        cols: COLS,
        rows: ROWS,
        variant: "neon",
        bg: camera.palette.need("bg"),
        seconds: 10.2,
        marks: MARKS,
        frames,
      })
      console.log(`  live nvim: ${frames.length} frames`)
    }
    camera.still("telescope", finder)
    camera.still("nvim", end)
  } finally {
    await s.close()
  }
}

// Something for the network graph to draw: bytes this script sends itself.
function loopback() {
  const server = Bun.listen({ hostname: "127.0.0.1", port: 0, socket: { data() {} } })
  const block = new Uint8Array(96 * 1024)
  let timer: Timer
  const client = Bun.connect({
    hostname: "127.0.0.1",
    port: server.port,
    socket: {
      data() {},
      open(socket) {
        const start = performance.now()
        timer = setInterval(() => {
          const t = (performance.now() - start) / 1000
          const swell = (Math.sin(t * 1.9) + Math.sin(t * 3.1 + 1) + 2.4) / 4.4
          socket.write(block.subarray(0, Math.floor(block.length * swell ** 1.5)))
        }, 50)
      },
    },
  })
  return async () => {
    clearInterval(timer)
    ;(await client).end()
    server.stop(true)
  }
}

// ── Everything else ─────────────────────────────────────────────────────────

const SHOTS: Record<string, (camera: Camera) => Promise<void>> = {
  nvim,

  async helix(camera) {
    const s = camera.open(["hx", "src/loom.rs:62"], { RUST_SRC_PATH: await rustSource() })
    try {
      await s.waitFor(/unused variable|NOR/, 30000)
      await s.settle(1500, 30000)
      s.send(`:vsplit src/trace.rs${ENTER}`)
      await s.settle(800)
      s.send(`:22${ENTER}`)
      await s.settle(400)
      s.send("xxx")
      await s.settle(800)
      camera.still("helix", await s.screen())
    } finally {
      await s.close()
    }
  },

  async lazygit(camera) {
    const s = camera.open(["lazygit"])
    try {
      await s.waitFor(/loom\.rs/, 15000)
      await s.settle(800)
      s.send("2")
      await s.settle(600)
      camera.still("lazygit", await s.screen())
    } finally {
      await s.close()
    }
  },

  async btop(camera) {
    const config = camera.box.env.XDG_CONFIG_HOME
    const quiet = loopback()
    const s = camera.open([
      "btop",
      "--force-utf",
      "--no-tty",
      "-c",
      `${config}/btop/btop.conf`,
      "--themes-dir",
      `${config}/btop/themes`,
    ])
    try {
      await s.until(27)
      camera.still("btop", await s.screen())
    } finally {
      await quiet()
      await s.close()
    }
  },

  async fzf(camera) {
    const s = camera.open(SHELL)
    try {
      await s.settle(500)
      const preview = "bat --color=always --decorations=always --style=numbers --highlight-line {2} {1}"
      const list = "rg -n --no-heading --trim --sort path --color always --colors match:none . src tests examples"
      s.send(
        `clear; ${list} | fzf --ansi --multi --no-hscroll --ellipsis '…' --height 100% --layout reverse ` +
          `--border --border-label ' silk-loom ' --delimiter : --info inline-right --prompt '  ' ` +
          `--pointer '▌' --marker '┃' --preview '${preview}' --preview-window 'right,56%,border-left,+{2}-12'${ENTER}`,
      )
      await s.waitFor(/\d+\/\d+/, 10000)
      await s.settle(500)
      for (const ch of "thread") {
        s.send(ch)
        await Bun.sleep(40)
      }
      await s.settle(900)
      for (const key of [DOWN, "\t", DOWN, "\t", "\t", DOWN]) {
        s.send(key)
        await s.settle(200)
      }
      await s.settle(900)
      camera.still("fzf", await s.screen())
    } finally {
      await s.close()
    }
  },

  async delta(camera) {
    const rev = camera.box
      .run(["git", "log", "--format=%h", "--grep", "drop corners"])
      .trim()
    await camera.shell("delta", [`git show --format= ${rev} | delta --paging=never | head -32`])
  },

  async bat(camera) {
    await camera.shell("bat", ["bat -r :28 src/router.rs"])
  },

  async lsd(camera) {
    await camera.shell("lsd", ["ls --tree --depth 2 | head -32"])
  },

  async fastfetch(camera) {
    await camera.shell("fastfetch", ["fastfetch", "git log --oneline --graph --color=always | head -13"])
  },

  async procs(camera) {
    // Parts of macOS only: every other row is something somebody here ran.
    // procs cuts piped rows at 80 columns, so they are cut here instead.
    const own =
      `perl -CS -Mutf8 -ne 'my $r = $_; $r =~ s/\\e\\[[0-9;:]*m//g; ` +
      `next if $r =~ /^\\s*\\d+\\s/ && $r !~ m{│ (/usr/libexec|/System/Library/(CoreServices|Frameworks|PrivateFrameworks))/}; ` +
      `next if $r =~ m{/(Users|home)/}; ` +
      `s/^((?:(?:\\e\\[[0-9;:]*m)*[^\\e\\n]){119}).*/$1\\e[0m/; print'`
    writeFileSync(join(camera.box.home, ".zshenv"), `daemons() { procs --or /usr/libexec /System/Library | ${own} | head -32 }\n`)
    await camera.shell("procs", ["daemons"])
  },

  async tmux(camera) {
    const conf = join(camera.box.env.XDG_CONFIG_HOME, "tmux/tmux.conf")
    const socket = `reel-${camera.box.variant}`
    const tmux = (...args: string[]) => camera.box.run(["tmux", "-L", socket, ...args])
    const s = camera.open(["tmux", "-L", socket, "-f", conf, "new-session", "-s", "silk", "-n", "loom"])
    try {
      await s.settle(900)
      tmux("split-window", "-h", "-l", "47%")
      tmux("split-window", "-v", "-l", "11")
      await s.settle(900)
      // The first build names the crate's full path, so it happens off camera.
      camera.box.run(["cargo", "test", "-q"])
      const keys = (pane: string, text: string) => tmux("send-keys", "-t", `silk:1.${pane}`, text, "Enter")
      keys("1", "clear; cargo test")
      keys("2", "clear; git log --oneline --graph --color=always | head -20")
      keys("3", "clear; lsd -l --blocks permission,size,date,name src")
      await s.settle(1500)
      tmux("new-window", "-d", "-n", "weave", "-t", "silk:2")
      tmux("new-window", "-d", "-n", "board", "-t", "silk:3")
      tmux("select-pane", "-t", "silk:1.1")
      await s.settle(1200)
      camera.still("tmux", await s.screen())
    } finally {
      Bun.spawnSync(["tmux", "-L", socket, "kill-server"], { env: camera.box.env })
      await s.close()
    }
  },

  async atuin(camera) {
    const { box } = camera
    const now = Math.floor(Date.now() / 1000)
    const history = [
      "git clone https://github.com/hyperb1iss/silkcircuit.git", "cargo new silk-loom --lib", "nvim src/palette.rs",
      "cargo test", "git commit -m 'feat(palette): one palette for the whole sheet'", "nvim src/thread.rs", "cargo clippy",
      "rg 'fn route' src", "bat src/thread.rs", "git switch -c traces", "nvim src/trace.rs", "cargo test traces_only_turn",
      "git diff --staged", "git commit -m 'feat(trace): route threads pad to pad'", "cargo bench", "git switch main",
      "lsd --tree src", "git merge --no-ff traces", "git push origin main", "cargo run --example ripple", "btop",
      "git log --oneline --graph -13", "cargo run --release", "nvim src/router.rs", "cargo test --test route",
      "git commit -m 'feat(router): give every trace a lane'", "cargo doc --open", "nvim patterns/satin.toml",
      "cargo run --example snap", "git tag v0.4.0", "git push --tags", "nvim src/loom.rs", "cargo check", "lazygit",
    ]
    const file = join(box.home, ".zsh_history")
    writeFileSync(
      file,
      history.map((cmd, i) => `: ${now - (history.length - i) ** 2 * 170}:${(i * 7) % 23};${cmd}\n`).join(""),
    )
    box.run(["atuin", "import", "zsh"], { HISTFILE: file })
    // Imported entries carry no exit status, which atuin paints as a failure.
    const db = [...new Bun.Glob("**/history.db").scanSync({ cwd: box.dir, absolute: true, dot: true })][0]
    box.run(["sqlite3", db, "UPDATE history SET exit = (command LIKE '%clippy%' OR command LIKE '%only_turn')"])
    const s = camera.open(["atuin", "search", "-i"], { ATUIN_SESSION: "019a0000000070008000000000000000" })
    try {
      await s.waitFor(/cargo check/, 15000)
      await s.settle(800)
      for (let i = 0; i < 3; i++) {
        s.send("\x1b[A")
        await s.settle(200)
      }
      await s.settle(800)
      camera.still("atuin", await s.screen())
    } finally {
      await s.close()
    }
  },
}

// ── Driver ──────────────────────────────────────────────────────────────────

type Job = { app: string; variant: string }

// What the edit leans on hardest goes first, so it can be cut against early.
const EARLY = ["lazygit-vibrant", "btop-glow", "fzf-soft", "delta-dawn"]
const only = process.env.VARIANT?.split(",") ?? VARIANTS
const all: Job[] = only.flatMap((variant) => Object.keys(SHOTS).map((app) => ({ app, variant })))
const label = ({ app, variant }: Job) => `${app}-${variant}`
const rank = (job: Job) => {
  if (job.app === "nvim") return 0
  const at = EARLY.indexOf(label(job))
  return at < 0 ? EARLY.length + 1 : at + 1
}

const args = Bun.argv.slice(2)
if (args.includes("--list")) {
  console.log(["pairs", ...Object.keys(SHOTS)].join("\n"))
  process.exit(0)
}
const unknown = args.filter((name) => name !== "pairs" && !all.some((job) => name === job.app || name === label(job)))
if (unknown.length) throw new Error(`unknown shot: ${unknown.join(" ")}`)

// Every shot gets a home of its own, so nothing one app writes is on another's
// screen, and an interrupted run still cleans up.
let box: Sandbox | undefined
const sweep = () => {
  if (box && process.env.KEEP) console.log(`  sandbox: ${box.dir}`)
  else box?.remove()
  box = undefined
}
process.on("exit", sweep)
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => process.exit(130))

if (!args.length || args.includes("pairs")) {
  save("pairs.json", pairs(ROOT, VARIANTS))
  console.log("  pairs")
}
const jobs = all.filter((job) => !args.length || args.includes(job.app) || args.includes(label(job)))
jobs.sort((a, b) => rank(a) - rank(b))
const failed: string[] = []
for (const job of jobs) {
  const takes = 3
  for (let take = 1; take <= takes; take++) {
    try {
      box = new Sandbox(job.variant)
      await SHOTS[job.app](new Camera(box))
      break
    } catch (error) {
      console.error(`  ${label(job)} take ${take}: ${error}`)
      if (take === takes) failed.push(label(job))
    } finally {
      sweep()
    }
  }
}
if (failed.length) {
  console.error(`failed: ${failed.join(" ")}`)
  process.exit(1)
}
if (!args.length && !process.env.VARIANT) check(DATA, VARIANTS)
process.exit(0)
