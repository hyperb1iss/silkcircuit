// A throwaway home for the camera: neutral identity, one fictional project,
// and every theme read out of extras/ the way a user would install it.

import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { join, resolve } from "node:path"

export const HERE = import.meta.dir
export const ROOT = resolve(HERE, "../..")
const LAZY = join(homedir(), ".local/share/nvim/lazy")
const SITE = join(homedir(), ".local/share/nvim/site")

const PLUGINS = [
  "blink.cmp",
  "gitsigns.nvim",
  "lualine.nvim",
  "neo-tree.nvim",
  "nui.nvim",
  "nvim-web-devicons",
  "plenary.nvim",
  "snacks.nvim",
  "telescope.nvim",
]

const PARSERS = ["bash", "diff", "json", "lua", "markdown", "markdown_inline", "rust", "toml", "yaml"]

// First match only, and a miss is an error: a silent one would film the
// wrong diff or, worse, a real name.
export function swap(text: string, from: string, to: string): string {
  if (!text.includes(from)) throw new Error(`nothing to replace: ${from}`)
  return text.replace(from, () => to)
}

function clone(from: string, to: string) {
  // APFS clones share blocks, so the copies cost no disk.
  const done = Bun.spawnSync(["/bin/cp", "-Rc", from, to])
  if (done.exitCode !== 0) cpSync(from, to, { recursive: true, dereference: true })
}

// rust-analyzer cannot type a std iterator without std's sources, and rustup
// does not install them by default. Fetched once per run, checksummed, and
// deleted with the run: installing the component would change this machine.
let source: Promise<string> | undefined
export const rustSource = () => (source ??= fetchSource())

async function fetchSource() {
  const version = Bun.spawnSync(["rustc", "--version"]).stdout.toString().split(" ")[1]
  const url = `https://static.rust-lang.org/dist/rust-src-${version}.tar.xz`
  const dir = mkdtempSync(join(tmpdir(), "reel-src-"))
  const archive = new Uint8Array(await (await fetch(url)).arrayBuffer())
  const want = (await (await fetch(`${url}.sha256`)).text()).split(/\s+/)[0]
  const got = new Bun.CryptoHasher("sha256").update(archive).digest("hex")
  if (got !== want) throw new Error(`checksum mismatch for ${url}`)
  await Bun.write(join(dir, "src.tar.xz"), archive)
  const inner = `rust-src-${version}/rust-src/lib/rustlib/src/rust/library`
  const done = Bun.spawnSync(["tar", "-xf", "src.tar.xz", inner], { cwd: dir })
  if (done.exitCode !== 0) throw new Error(done.stderr.toString())
  rmSync(join(dir, "src.tar.xz"))
  process.on("exit", () => rmSync(dir, { recursive: true, force: true }))
  return join(dir, inner)
}

export class Sandbox {
  readonly dir: string
  readonly home: string
  readonly work: string
  readonly env: Record<string, string>

  constructor(readonly variant: string) {
    this.dir = mkdtempSync(join(tmpdir(), "reel-"))
    this.home = join(this.dir, "home")
    this.work = join(this.home, "dev/silk-loom")
    const xdg = (name: string) => {
      const path = join(this.dir, name)
      mkdirSync(path, { recursive: true })
      return path
    }
    mkdirSync(this.work, { recursive: true })
    const rust = Bun.spawnSync(["rustup", "which", "rustc"]).stdout.toString().trim()

    this.env = {
      HOME: this.home,
      XDG_CONFIG_HOME: xdg("config"),
      XDG_DATA_HOME: xdg("data"),
      XDG_STATE_HOME: xdg("state"),
      XDG_CACHE_HOME: xdg("cache"),
      XDG_RUNTIME_DIR: xdg("run"),
      TMPDIR: xdg("tmp"),
      CARGO_HOME: xdg("cargo"),
      CARGO_NET_OFFLINE: "true",
      ZDOTDIR: this.home,
      PATH: `/opt/homebrew/bin:${resolve(rust, "..")}:/usr/bin:/bin:/usr/sbin:/sbin`,
      SHELL: "/bin/zsh",
      USER: "silkcircuit",
      LOGNAME: "silkcircuit",
      TERM: "xterm-256color",
      COLORTERM: "truecolor",
      // Neovim only trusts an xterm with undercurl when a VTE is behind it.
      VTE_VERSION: "7600",
      LANG: "en_US.UTF-8",
      EDITOR: "nvim",
      REEL_VARIANT: variant,
    }
    this.project()
    this.shell()
    this.git()
    this.apps()
    this.nvim()
  }

  config(path: string): string {
    const file = join(this.env.XDG_CONFIG_HOME, path)
    mkdirSync(resolve(file, ".."), { recursive: true })
    return file
  }

  extra(tool: string, ext: string): string {
    return join(ROOT, "extras", tool, `silkcircuit-${this.variant}${ext}`)
  }

  run(argv: string[], env: Record<string, string> = {}, cwd = this.work): string {
    const done = Bun.spawnSync(argv, { cwd, env: { ...this.env, ...env } })
    if (done.exitCode !== 0) {
      throw new Error(`${argv.join(" ")}\n${done.stdout}${done.stderr}`)
    }
    return done.stdout.toString()
  }

  // ── The project ───────────────────────────────────────────────────────────

  private write(path: string, text: string) {
    const file = join(this.work, path)
    mkdirSync(resolve(file, ".."), { recursive: true })
    writeFileSync(file, text)
  }

  private project() {
    writeFileSync(
      join(this.home, ".gitconfig"),
      `[user]\n\tname = SilkCircuit\n\temail = silkcircuit@example.com\n[init]\n\tdefaultBranch = main\n`,
    )
    const read = (path: string) => readFileSync(join(HERE, "world", path), "utf8")
    const git = (...args: string[]) => this.run(["git", ...args])
    git("init", "-q")

    let hour = 0
    const commit = (subject: string, files: Record<string, string>) => {
      for (const [path, text] of Object.entries(files)) this.write(path, text)
      hour += 1
      const day = 1 + Math.floor(hour * 0.8)
      const date = `2026-12-${String(day).padStart(2, "0")}T${10 + (hour % 9)}:24:00Z`
      git("add", "-A")
      this.run(["git", "commit", "-q", "-m", subject], {
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_DATE: date,
      })
    }
    const take = (...paths: string[]) => Object.fromEntries(paths.map((p) => [p, read(p)]))

    const loom = read("src/loom.rs")
    const trace = read("src/trace.rs")
    const lib = read("src/lib.rs")

    commit("chore: start silk-loom", {
      ...take("Cargo.toml", "Cargo.lock", "LICENSE", "README.md", "rustfmt.toml"),
      ".gitignore": read(".gitignore"),
      "src/lib.rs": "//! Threads in, circuits out.\n",
    })
    commit("feat(palette): one palette for the whole sheet", take("src/palette.rs"))
    commit("feat(thread): points, lift and shimmer", take("src/thread.rs"))
    commit("ci: run the tests on every push", take(".github/workflows/ci.yml"))
    git("tag", "v0.3.0")
    git("checkout", "-q", "-b", "traces")
    // The before side of the diff on camera.
    let early = swap(trace, "/// Narrowest gap that still reads as two lines.\npub const CLEARANCE: f32 = 0.25;", "pub const GAP: f32 = 0.5;")
    early = swap(early, "    /// Routes one trace and drops any corner that does nothing.\n", "")
    early = swap(early, "let mut points = path.route(ends.0, ends.1);\n        points.dedup_by(|a, b| a.distance(*b) < CLEARANCE);", "let points = path.route(ends.0, ends.1);")
    early = swap(early, "    /// Total length, measured pad to pad.\n    pub fn length(&self) -> f32 {\n        self.points\n            .windows(2)\n            .map(|pair| pair[0].distance(pair[1]))\n            .sum()\n    }", "    pub fn length(&self) -> f32 {\n        let mut total = 0.0;\n        for i in 1..self.points.len() {\n            total += self.points[i - 1].distance(self.points[i]);\n        }\n        total\n    }")
    early = swap(early, "let straight = dx.abs() < 1e-3 || dy.abs() < 1e-3;", "let straight = dx == 0.0 || dy == 0.0;")
    early = swap(early, "(dx.abs() - dy.abs()).abs() < 1e-3", "dx.abs() == dy.abs()")
    commit("feat(trace): route threads pad to pad", { "src/trace.rs": early })
    commit("feat(error): say why a thread frayed", take("src/error.rs"))
    git("checkout", "-q", "main")
    commit("feat(patterns): plain, twill and satin", take("patterns/plain.toml", "patterns/twill.toml", "patterns/satin.toml"))
    commit("docs: name the weaves", take("docs/weaves.md"))
    this.run(["git", "merge", "-q", "--no-ff", "-m", "feat: threads become traces", "traces"], {
      GIT_AUTHOR_DATE: "2026-12-08T15:24:00Z",
      GIT_COMMITTER_DATE: "2026-12-08T15:24:00Z",
    })
    git("branch", "-q", "-d", "traces")

    // What the uncommitted edit on camera changes, taken back out.
    let before = swap(loom, "            Weave::Satin { float, shift } if float > 4 => float,\n", "            Weave::Satin { float, .. } => float,\n")
    before = swap(before, "            other => {\n                let why = format!(\"{other:?} needs a longer float\");\n                return Err(Frayed::Tangled(why));\n            }\n", "")
    before = swap(before, "        println!(\"snapped {} threads\", self.threads.len());\n        Ok(self.threads.len())", "        let count = self.threads.len();\n        Ok(count)")
    commit("feat(loom): string the warp", { "src/loom.rs": before, "src/lib.rs": lib })
    commit("feat(fabric): cut a finished sheet", take("src/fabric.rs", "src/main.rs"))
    commit("fix(trace): drop corners that do nothing", { "src/trace.rs": trace })
    git("checkout", "-q", "-b", "router")
    commit("feat(router): give every trace a lane", take("src/router.rs"))
    commit("test(router): bends once, lands on a pad", take("tests/route.rs"))
    git("checkout", "-q", "main")
    commit("perf(loom): ripple without allocating", take("benches/weave.rs"))
    commit("test: neighbours never share a hue", take("tests/weave.rs"))
    this.run(["git", "merge", "-q", "--no-ff", "-m", "feat: a lane for every signal", "router"], {
      GIT_AUTHOR_DATE: "2026-12-13T15:24:00Z",
      GIT_COMMITTER_DATE: "2026-12-13T15:24:00Z",
    })
    git("branch", "-q", "-d", "router")
    commit("feat(patterns): basket, herringbone and damask", take("patterns/basket.toml", "patterns/herringbone.toml", "patterns/damask.toml"))
    commit("docs: how a trace turns", take("docs/traces.md"))
    commit("chore: release 0.4.0", take("CHANGELOG.md"))
    git("tag", "v0.4.0")
    git("branch", "damask-loom")
    git("branch", "satin-shift", "HEAD~2")

    // The working tree on camera: one real edit, one staged, two untracked.
    this.write("src/loom.rs", loom)
    this.write("patterns/satin.toml", swap(read("patterns/satin.toml"), "shift = 2", "shift = 3"))
    git("add", "patterns/satin.toml")
    this.write("examples/ripple.rs", read("examples/ripple.rs"))
    this.write("examples/snap.rs", read("examples/snap.rs"))

    // A fresh checkout stamps every file with the same minute.
    for (const path of this.run(["git", "ls-files"]).trim().split("\n")) {
      const when = this.run(["git", "log", "-1", "--format=%cd", "--date=format:%Y%m%d%H%M.%S", "--", path]).trim()
      if (when && !path.endsWith("loom.rs")) this.run(["touch", "-t", when, path])
    }
  }

  // ── The shell and the tools ───────────────────────────────────────────────

  private shell() {
    // Starship reads the account from the password database, so the name is
    // pinned in the copy the camera sees.
    const starship = this.config("starship.toml")
    let toml = readFileSync(this.extra("starship", ".toml"), "utf8")
    toml = toml.replace(/\[ \$user\]/g, "[ silkcircuit]")
    if (!toml.includes("[ silkcircuit]")) throw new Error("could not pin the starship username")
    writeFileSync(starship, toml)
    this.env.STARSHIP_CONFIG = starship
    writeFileSync(
      join(this.home, ".zshrc"),
      [
        "export USER=silkcircuit USERNAME=silkcircuit",
        "export COLUMNS",
        'export PROMPT_EOL_MARK=""',
        "setopt no_beep",
        "unsetopt prompt_sp",
        "alias ls='lsd -l --blocks inode,links,permission,size,date,git,name'",
        `source ${this.extra("fzf", ".sh")}`,
        'eval "$(starship init zsh)"',
        "",
      ].join("\n"),
    )
  }

  private git() {
    const file = join(this.home, ".gitconfig")
    writeFileSync(
      file,
      readFileSync(file, "utf8") +
        `[include]\n\tpath = ${this.extra("git", ".gitconfig")}\n[core]\n\tpager = delta\n[delta]\n\tfeatures = silkcircuit-${this.variant}\n`,
    )
  }

  private apps() {
    const { variant } = this
    const copy = (from: string, to: string) => cpSync(from, this.config(to))

    this.env.BAT_CONFIG_DIR = join(this.env.XDG_CONFIG_HOME, "bat")
    this.env.BAT_CACHE_PATH = join(this.env.XDG_CACHE_HOME, "bat")
    this.env.BAT_THEME = `silkcircuit-${variant}`
    this.env.BAT_PAGING = "never"
    copy(this.extra("bat", ".tmTheme"), `bat/themes/silkcircuit-${variant}.tmTheme`)
    this.run(["bat", "cache", "--build", "--source", this.env.BAT_CONFIG_DIR, "--target", this.env.BAT_CACHE_PATH])

    copy(this.extra("btop", ".theme"), `btop/themes/silkcircuit-${variant}.theme`)
    // No process box: btop cannot hide its owner column.
    writeFileSync(
      this.config("btop/btop.conf"),
      `color_theme = "silkcircuit-${variant}"
theme_background = True
truecolor = True
rounded_corners = True
graph_symbol = "braille"
shown_boxes = "cpu mem net"
net_iface = "lo0"
update_ms = 100
show_battery = False
show_disks = False
show_uptime = False
clock_format = ""
`,
    )

    writeFileSync(
      this.config("lazygit/config.yml"),
      `gui:
  nerdFontsVersion: "3"
  showBottomLine: false
  showPanelJumps: true
  border: rounded
  showCommandLog: false
  sidePanelWidth: 0.4
  showDivergenceFromBaseBranch: none
git:
  autoFetch: false
  autoRefresh: false
update:
  method: never
disableStartupPopups: true
`,
    )
    this.env.LG_CONFIG_FILE = `${this.config("lazygit/config.yml")},${this.extra("lazygit", ".yml")}`

    copy(this.extra("lsd", ".yaml"), "lsd/colors.yaml")
    writeFileSync(
      this.config("lsd/config.yaml"),
      `---\ncolor:\n  when: always\n  theme: custom\nicons:\n  when: always\n  theme: fancy\ndate: "+%a %b %e %Y %H:%M"\n`,
    )

    // procs ignores XDG_CONFIG_HOME on macOS. The User column goes, since it
    // names whoever owns the machine.
    let procs = readFileSync(this.extra("procs", ".toml"), "utf8")
      .split(/(?=\[\[columns\]\])/)
      .filter((block) => !/kind\s*=\s*"User"/.test(block))
      .join("")
    procs = swap(procs, 'color_mode = "Auto"', 'color_mode = "Always"')
    procs = procs.replace(/^\[sort\][\s\S]*?(?=^\[)/m, '[sort]\ncolumn = 4\norder = "Descending"\n\n')
    if (/kind\s*=\s*"User"/.test(procs)) throw new Error("the procs User column survived")
    writeFileSync(join(this.home, ".procs.toml"), procs)

    // Modules that describe this particular machine go, and so does the
    // terminal, which would name the camera. Generic ones fill the block.
    const drop = "host|uptime|packages|terminal|de|memory|disk|display|battery"
    const line = (type: string, icon: string, name: string) =>
      `    { "type": "${type}", "key": "${icon}  ${name.padEnd(11)}" }`
    const fetch = readFileSync(this.extra("fastfetch", ".jsonc"), "utf8")
      .split("\n")
      .filter((text) => !new RegExp(`"type": "(${drop})"`).test(text))
      .join("\n")
    writeFileSync(
      this.config("fastfetch/config.jsonc"),
      swap(
        fetch,
        "\n  ]\n}",
        `\n${[
          line("opengl", "\uf1b2", "opengl"),
          line("editor", "\ue62b", "editor"),
          line("locale", "\uf0ac", "locale"),
          line("terminalsize", "\uf120", "size"),
          line("version", "\uf02b", "fastfetch"),
        ].join(",\n")}\n  ]\n}`,
      ),
    )
    copy(this.extra("helix", ".toml"), `helix/themes/silkcircuit-${variant}.toml`)
    writeFileSync(
      this.config("helix/config.toml"),
      `theme = "silkcircuit-${variant}"

[editor]
true-color = true
undercurl = true
line-number = "absolute"
cursorline = true
bufferline = "always"
color-modes = true
popup-border = "all"

[editor.lsp]
display-inlay-hints = false

[editor.indent-guides]
render = true

[editor.statusline]
left = ["mode", "spinner", "version-control", "file-name", "file-modification-indicator"]
right = ["diagnostics", "selections", "position", "file-type"]
`,
    )

    // The stock status line prints the hostname, so the copy names the board.
    const tmux = swap(readFileSync(this.extra("tmux", ".conf"), "utf8"), "#h ", "loom ")
    writeFileSync(
      this.config("tmux/tmux.conf"),
      `${tmux}
set -g default-terminal "tmux-256color"
set -as terminal-overrides ",*:Tc"
set -g escape-time 0
set -g base-index 1
set -g pane-base-index 1
set -g pane-border-lines single
set -g default-command "zsh --no-globalrcs -i"
`,
    )

    copy(this.extra("atuin", ".toml"), `atuin/themes/silkcircuit-${variant}.toml`)
    writeFileSync(
      this.config("atuin/config.toml"),
      `auto_sync = false
update_check = false
style = "full"
inline_height = 0
show_help = true
show_preview = true
show_tabs = true
invert = false
enter_accept = false

[daemon]
enabled = false

[theme]
name = "silkcircuit-${variant}"
`,
    )
    this.env.ATUIN_CONFIG_DIR = join(this.env.XDG_CONFIG_HOME, "atuin")
  }

  // ── Neovim ────────────────────────────────────────────────────────────────

  private nvim() {
    copyInit(this.config("nvim/init.lua"))
    const pack = join(this.env.XDG_DATA_HOME, "nvim/site/pack/reel/start")
    mkdirSync(pack, { recursive: true })
    for (const plugin of PLUGINS) {
      if (!existsSync(join(LAZY, plugin))) throw new Error(`no local copy of ${plugin}`)
      clone(join(LAZY, plugin), join(pack, plugin))
    }
    const parser = join(this.env.XDG_DATA_HOME, "nvim/site/parser")
    const queries = join(this.env.XDG_DATA_HOME, "nvim/site/queries")
    mkdirSync(parser, { recursive: true })
    mkdirSync(queries, { recursive: true })
    for (const lang of PARSERS) {
      clone(join(SITE, "parser", `${lang}.so`), join(parser, `${lang}.so`))
      clone(join(LAZY, "nvim-treesitter/runtime/queries", lang), join(queries, lang))
    }
    const theme = join(pack, "silkcircuit")
    mkdirSync(theme)
    clone(join(ROOT, "lua"), join(theme, "lua"))
    clone(join(ROOT, "colors"), join(theme, "colors"))
    chmodSync(this.home, 0o755)
  }

  remove() {
    rmSync(this.dir, { recursive: true, force: true })
  }
}

function copyInit(to: string) {
  cpSync(join(HERE, "nvim/init.lua"), to)
}
