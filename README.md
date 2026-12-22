# 💜⚡ SilkCircuit: Electric Meets Elegant

<div align="center">

[![Theme](https://img.shields.io/badge/Design_System-SilkCircuit-e135ff?style=for-the-badge&logo=paintbrush&logoColor=white)](https://github.com/hyperb1iss/silkcircuit)
[![Docs](https://img.shields.io/badge/Docs-silkcircuit-80ffea?style=for-the-badge&logo=readthedocs&logoColor=white)](https://hyperb1iss.github.io/silkcircuit/)
[![WCAG](https://img.shields.io/badge/WCAG%20AA-Compliant-50fa7b?style=for-the-badge&logo=accessibility&logoColor=white)](https://www.w3.org/WAI/WCAG21/quickref/)
[![License](https://img.shields.io/badge/License-MIT-ff79c6?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)

[![Neovim](https://img.shields.io/badge/Neovim%200.10+-e135ff.svg?style=for-the-badge&logo=neovim&logoColor=white)](https://neovim.io/)
[![VSCode](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=hyperb1iss.silkcircuit-theme)
[![Chrome](https://img.shields.io/badge/Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/silkcircuit-neon/cgfmknleojhdenlaeddlgonnipfpicdf)

🌌 _A vibrant cyberpunk color system for your entire dev environment._ 🎆

[⚡ Quick Start](#-quick-start) · [💜 Neovim](#-neovim) · [🎨 Variants](#-variants) · [🌃 Full Ecosystem](#-full-ecosystem) · [📖 Documentation](https://hyperb1iss.github.io/silkcircuit/)

</div>

<div align="center">
  <img src="assets/silkcircuit-lockup-banner.png" alt="SilkCircuit" width="80%">
</div>

<br>

<div align="center">
  <img src="assets/screenshots/nvim-neotree.png" alt="SilkCircuit in Neovim with Neo-tree" width="90%">
</div>

## 🎭 What Is SilkCircuit?

One set of color roles, five variants, every tool in your workflow. A string is the same pink in Neovim, VS Code, Helix, and bat, and your terminal, prompt, and system monitor match them. Every theme file is generated from the same palette, and the tests hold its text to WCAG AA contrast.

### 🌐 Platforms

| Category            | Targets                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| 💻 **Editors**      | Neovim (39 plugin integrations), AstroNvim, VS Code, Helix                          |
| 🖥️ **Terminals**    | Ghostty, Kitty, Alacritty, WezTerm, foot, iTerm2, Warp, Windows Terminal            |
| 🪟 **Multiplexers** | tmux, Zellij, Herdr                                                                 |
| 🔧 **CLI Tools**    | Git and delta, lazygit, bat, fzf, lsd, dircolors, Starship, Atuin, K9s, Claude Code |
| 📊 **System**       | btop, procs, fastfetch, dmesg, [htop](https://github.com/hyperb1iss/homebrew-tap)   |
| 🌐 **Apps**         | Chrome (themes and DevTools), Slack, COSMIC Desktop                                 |

### 🎨 Variants

The same code, five ways:

<p align="center">
  <img src="assets/screenshots/variants.png" alt="One Lua snippet in the neon, vibrant, soft, glow, and dawn variants" width="100%">
</p>

| Variant        | Style                                  | Best For              |
| -------------- | -------------------------------------- | --------------------- |
| ⚡ **Neon**    | The original: electric on deep violet  | Everyday coding       |
| 🔮 **Vibrant** | Fully saturated accents                | Maximum voltage       |
| 🌸 **Soft**    | Pastel accents on a lighter background | Long sessions         |
| 🌌 **Glow**    | Pure neon on near-black                | Dark rooms, OLED      |
| 🌅 **Dawn**    | Deep accents on a light background     | Daytime, bright rooms |

## 🪄 Quick Start

### ⚡ Universal Installer

The fastest way to theme everything at once. It detects your installed tools, drops each theme where that tool looks for it, prints the one line that turns it on, and backs up anything it replaces:

```bash
git clone https://github.com/hyperb1iss/silkcircuit.git
cd silkcircuit
./install.sh --dry-run     # see what it would touch
./install.sh               # all five variants, side by side
./install.sh --variant glow
```

On Windows:

```powershell
git clone https://github.com/hyperb1iss/silkcircuit.git
cd silkcircuit
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Your dotfiles are safe: a config you've linked elsewhere stays linked, and anything inside another git repo is skipped.

### 🎯 Individual Platforms

Pick what you need:

<details open>
<summary><b>🔮 Neovim</b> (lazy.nvim)</summary>

```lua
{
  "hyperb1iss/silkcircuit",
  lazy = false,
  priority = 1000,
  config = function()
    vim.cmd.colorscheme("silkcircuit")
  end,
}
```

</details>

<details>
<summary><b>📦 Neovim</b> (packer.nvim)</summary>

```lua
use {
  "hyperb1iss/silkcircuit",
  config = function()
    vim.cmd("colorscheme silkcircuit")
  end
}
```

</details>

<details>
<summary><b>🔌 Neovim</b> (vim-plug)</summary>

```vim
call plug#begin()
Plug 'hyperb1iss/silkcircuit'
call plug#end()

set termguicolors
colorscheme silkcircuit
```

</details>

<details>
<summary><b>💎 VS Code</b></summary>

Install from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=hyperb1iss.silkcircuit-theme) or [Open VSX](https://open-vsx.org/extension/hyperb1iss/silkcircuit-theme), or:

```bash
code --install-extension hyperb1iss.silkcircuit-theme
```

Then press `Ctrl+K Ctrl+T` (`Cmd+K Cmd+T` on macOS) and pick a variant.

</details>

<details>
<summary><b>🌐 Chrome</b></summary>

[Neon](https://chromewebstore.google.com/detail/silkcircuit-neon/cgfmknleojhdenlaeddlgonnipfpicdf) and [Glow](https://chromewebstore.google.com/detail/silkcircuit-glow/plfelbhlopieieamhpooohnogplfdnea) are on the Chrome Web Store. All five load from a clone of this repo:

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Choose **Load unpacked** and select `extras/chrome-theme/silkcircuit-{variant}`.

</details>

<details>
<summary><b>🖥️ Terminals</b></summary>

Copy the themes in and name one. Ghostty and Kitty, for example:

```bash
mkdir -p ~/.config/ghostty/themes ~/.config/kitty/themes
cp extras/ghostty/silkcircuit-{neon,vibrant,soft,glow,dawn} ~/.config/ghostty/themes/
cp extras/kitty/silkcircuit-*.conf ~/.config/kitty/themes/
```

```ini
# ~/.config/ghostty/config: dawn by day, neon by night
theme = light:silkcircuit-dawn,dark:silkcircuit-neon
```

```ini
# ~/.config/kitty/kitty.conf
include themes/silkcircuit-neon.conf
```

The [terminal guide](https://hyperb1iss.github.io/silkcircuit/extras/terminals) has the line for every other terminal.

</details>

<details>
<summary><b>🔧 CLI Tools</b></summary>

These are the copies. The [extras guide](https://hyperb1iss.github.io/silkcircuit/extras/) has a page per tool with the line that turns each one on.

```bash
# btop, Atuin, bat, lazygit, fzf, k9s: a folder of themes, so take all five
mkdir -p ~/.config/{btop/themes,atuin/themes,lazygit,fzf,k9s/skins} "$(bat --config-dir)/themes"
cp extras/btop/silkcircuit-*.theme ~/.config/btop/themes/
cp extras/atuin/silkcircuit-*.toml ~/.config/atuin/themes/
cp extras/bat/silkcircuit-*.tmTheme "$(bat --config-dir)/themes/" && bat cache --build
cp extras/lazygit/silkcircuit-*.yml ~/.config/lazygit/
cp extras/fzf/silkcircuit-*.sh ~/.config/fzf/
cp extras/k9s/silkcircuit-*.yaml ~/.config/k9s/skins/   # `k9s info` shows your folder

# Git colors with a delta feature block
mkdir -p ~/.config/git
cp extras/git/silkcircuit-neon.gitconfig ~/.config/git/
git config --global --add include.path ~/.config/git/silkcircuit-neon.gitconfig

# lsd, procs, Starship, fastfetch, dircolors, dmesg: one file each, and these
# replace what is there, so back up a config you want to keep
mkdir -p ~/.config/{lsd,procs,fastfetch,terminal-colors.d}
cp extras/lsd/silkcircuit-neon.yaml ~/.config/lsd/colors.yaml
cp extras/procs/silkcircuit-neon.toml ~/.config/procs/config.toml
cp extras/starship/silkcircuit-neon.toml ~/.config/starship.toml
cp extras/fastfetch/silkcircuit-neon.jsonc ~/.config/fastfetch/config.jsonc
cp extras/dircolors/silkcircuit-neon.dircolors ~/.dircolors
cp extras/dmesg/silkcircuit-neon.scheme ~/.config/terminal-colors.d/dmesg.scheme
```

```powershell
# fzf
New-Item -ItemType Directory -Force "$env:APPDATA\silkcircuit\fzf"
Copy-Item extras\fzf\silkcircuit-*.ps1 "$env:APPDATA\silkcircuit\fzf\"
. "$env:APPDATA\silkcircuit\fzf\silkcircuit-neon.ps1"

# Starship prompt
New-Item -ItemType Directory -Force "$HOME\.config"
Copy-Item extras\starship\silkcircuit-neon.toml "$HOME\.config\starship.toml"
```

</details>

## 💜 Neovim

The Neovim theme is the most feature-rich target: 39 plugin integrations, all loaded in milliseconds, and it remembers your variant between sessions.

<div align="center">
  <img src="assets/screenshots/nvim-telescope.png" alt="Telescope integration" width="85%">
</div>

### 🎪 Configuration

Everything here is optional. The options show their defaults, and the styles are an example of turning up the emphasis:

```lua
require("silkcircuit").setup({
  transparent = false,
  terminal_colors = true,
  dim_inactive = false,
  variant = "neon",       -- leave out to keep the one you last picked

  styles = {
    comments = { italic = true },  -- the default
    keywords = { bold = true },
    functions = { bold = true, italic = true },
    variables = {},
    strings = { italic = true },
  },

  integrations = {
    alpha = false,        -- all 39 ship enabled; set one false to skip it
  },
})
```

### 🔮 Plugin Support

All 39 are defined up front, whether or not the plugin is installed, so nothing waits on detection.

- 🎯 **Core**: LSP, Treesitter, Treesitter Context, Markdown, Lazy, Mason
- 🔍 **Find**: Telescope, fzf-lua, Snacks, Grug-far, Trouble
- 📁 **Files**: Neo-tree, nvim-tree, Oil
- 🏃 **Move**: Flash, Harpoon, Which-Key, Aerial, Dropbar, Window Picker
- 🧩 **Complete**: blink.cmp, nvim-cmp, Avante
- 🔧 **Git and dev**: Gitsigns, Neogit, Octo, DAP, Neotest
- 💎 **UI**: Lualine, BufferLine, Noice, Notify, Fidget, Alpha, Mini, UFO, Indent Blankline, Rainbow Delimiters, Render Markdown

### 🛸 AstroNvim

```lua
-- ~/.config/nvim/lua/plugins/silkcircuit.lua
return {
  { "hyperb1iss/silkcircuit", name = "silkcircuit", lazy = false, priority = 1000 },
  { "AstroNvim/astroui", opts = { colorscheme = "silkcircuit" } },
}
```

The [AstroNvim guide](extras/astronvim/README.md) adds the matching statusline and Neo-tree setup.

### 🎮 Commands

| Command                    | Description                                  |
| -------------------------- | -------------------------------------------- |
| `:SilkCircuit {variant}`   | Switch variant (neon/vibrant/soft/glow/dawn) |
| `:SilkCircuitContrast`     | Check WCAG contrast compliance               |
| `:SilkCircuitGlow`         | Toggle glow mode (on/off/toggle)             |
| `:SilkCircuitIntegrations` | List integrations: detected, themed, off     |
| `:checkhealth silkcircuit` | Run diagnostics                              |

## 🌃 Full Ecosystem

The [extras guide](https://hyperb1iss.github.io/silkcircuit/extras/) has a page per tool with the install path and the line that turns it on, and [extras/README.md](extras/README.md) is the same thing next to the files.

<details>
<summary><b>📦 Every theme file, by tool</b></summary>
<br>

<!-- extras:start -->

| Target                          | Format                                                                                             | Generated files                                                                                                                                                                                                                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alacritty                       | [reference](https://alacritty.org/config-alacritty.html#colors)                                    | [neon](extras/alacritty/silkcircuit-neon.toml) · [vibrant](extras/alacritty/silkcircuit-vibrant.toml) · [soft](extras/alacritty/silkcircuit-soft.toml) · [glow](extras/alacritty/silkcircuit-glow.toml) · [dawn](extras/alacritty/silkcircuit-dawn.toml)                                    |
| Atuin                           | [reference](https://github.com/atuinsh/atuin/blob/main/crates/atuin-client/src/theme.rs)           | [neon](extras/atuin/silkcircuit-neon.toml) · [vibrant](extras/atuin/silkcircuit-vibrant.toml) · [soft](extras/atuin/silkcircuit-soft.toml) · [glow](extras/atuin/silkcircuit-glow.toml) · [dawn](extras/atuin/silkcircuit-dawn.toml)                                                        |
| bat                             | [reference](https://github.com/sharkdp/bat#adding-new-themes)                                      | [neon](extras/bat/silkcircuit-neon.tmTheme) · [vibrant](extras/bat/silkcircuit-vibrant.tmTheme) · [soft](extras/bat/silkcircuit-soft.tmTheme) · [glow](extras/bat/silkcircuit-glow.tmTheme) · [dawn](extras/bat/silkcircuit-dawn.tmTheme)                                                   |
| btop                            | [reference](https://github.com/aristocratos/btop#themes)                                           | [neon](extras/btop/silkcircuit-neon.theme) · [vibrant](extras/btop/silkcircuit-vibrant.theme) · [soft](extras/btop/silkcircuit-soft.theme) · [glow](extras/btop/silkcircuit-glow.theme) · [dawn](extras/btop/silkcircuit-dawn.theme)                                                        |
| Claude Code                     | [reference](https://code.claude.com/docs/en/statusline)                                            | [neon](extras/claude/silkcircuit-neon.sh) · [vibrant](extras/claude/silkcircuit-vibrant.sh) · [soft](extras/claude/silkcircuit-soft.sh) · [glow](extras/claude/silkcircuit-glow.sh) · [dawn](extras/claude/silkcircuit-dawn.sh)                                                             |
| COSMIC Desktop                  | [reference](https://github.com/pop-os/cosmic-theme)                                                | [neon](extras/cosmic/silkcircuit-neon.ron) · [vibrant](extras/cosmic/silkcircuit-vibrant.ron) · [soft](extras/cosmic/silkcircuit-soft.ron) · [glow](extras/cosmic/silkcircuit-glow.ron) · [dawn](extras/cosmic/silkcircuit-dawn.ron)                                                        |
| GNU dircolors                   | [reference](https://man7.org/linux/man-pages/man1/dircolors.1.html)                                | [neon](extras/dircolors/silkcircuit-neon.dircolors) · [vibrant](extras/dircolors/silkcircuit-vibrant.dircolors) · [soft](extras/dircolors/silkcircuit-soft.dircolors) · [glow](extras/dircolors/silkcircuit-glow.dircolors) · [dawn](extras/dircolors/silkcircuit-dawn.dircolors)           |
| dmesg                           | [reference](https://www.man7.org/linux/man-pages/man5/terminal-colors.d.5.html)                    | [neon](extras/dmesg/silkcircuit-neon.scheme) · [vibrant](extras/dmesg/silkcircuit-vibrant.scheme) · [soft](extras/dmesg/silkcircuit-soft.scheme) · [glow](extras/dmesg/silkcircuit-glow.scheme) · [dawn](extras/dmesg/silkcircuit-dawn.scheme)                                              |
| fastfetch                       | [reference](https://github.com/fastfetch-cli/fastfetch/wiki/Configuration)                         | [neon](extras/fastfetch/silkcircuit-neon.jsonc) · [vibrant](extras/fastfetch/silkcircuit-vibrant.jsonc) · [soft](extras/fastfetch/silkcircuit-soft.jsonc) · [glow](extras/fastfetch/silkcircuit-glow.jsonc) · [dawn](extras/fastfetch/silkcircuit-dawn.jsonc)                               |
| foot                            | [reference](https://codeberg.org/dnkl/foot/src/branch/master/doc/foot.ini.5.scd)                   | [neon](extras/foot/silkcircuit-neon.ini) · [vibrant](extras/foot/silkcircuit-vibrant.ini) · [soft](extras/foot/silkcircuit-soft.ini) · [glow](extras/foot/silkcircuit-glow.ini) · [dawn](extras/foot/silkcircuit-dawn.ini)                                                                  |
| fzf                             | [reference](https://github.com/junegunn/fzf/blob/master/man/man1/fzf.1)                            | [neon](extras/fzf/silkcircuit-neon.sh) · [vibrant](extras/fzf/silkcircuit-vibrant.sh) · [soft](extras/fzf/silkcircuit-soft.sh) · [glow](extras/fzf/silkcircuit-glow.sh) · [dawn](extras/fzf/silkcircuit-dawn.sh)                                                                            |
| fzf (PowerShell)                | [reference](https://github.com/junegunn/fzf/blob/master/man/man1/fzf.1)                            | [neon](extras/fzf/silkcircuit-neon.ps1) · [vibrant](extras/fzf/silkcircuit-vibrant.ps1) · [soft](extras/fzf/silkcircuit-soft.ps1) · [glow](extras/fzf/silkcircuit-glow.ps1) · [dawn](extras/fzf/silkcircuit-dawn.ps1)                                                                       |
| Ghostty                         | [reference](https://ghostty.org/docs/config/reference#theme)                                       | [neon](extras/ghostty/silkcircuit-neon) · [vibrant](extras/ghostty/silkcircuit-vibrant) · [soft](extras/ghostty/silkcircuit-soft) · [glow](extras/ghostty/silkcircuit-glow) · [dawn](extras/ghostty/silkcircuit-dawn)                                                                       |
| Ghostty GTK chrome              | [reference](https://ghostty.org/docs/config/reference#gtk-custom-css)                              | [neon](extras/ghostty/silkcircuit-neon.css) · [vibrant](extras/ghostty/silkcircuit-vibrant.css) · [soft](extras/ghostty/silkcircuit-soft.css) · [glow](extras/ghostty/silkcircuit-glow.css) · [dawn](extras/ghostty/silkcircuit-dawn.css)                                                   |
| Git                             | [reference](https://git-scm.com/docs/git-config#Documentation/git-config.txt-color)                | [neon](extras/git/silkcircuit-neon.gitconfig) · [vibrant](extras/git/silkcircuit-vibrant.gitconfig) · [soft](extras/git/silkcircuit-soft.gitconfig) · [glow](extras/git/silkcircuit-glow.gitconfig) · [dawn](extras/git/silkcircuit-dawn.gitconfig)                                         |
| Helix                           | [reference](https://docs.helix-editor.com/themes.html)                                             | [neon](extras/helix/silkcircuit-neon.toml) · [vibrant](extras/helix/silkcircuit-vibrant.toml) · [soft](extras/helix/silkcircuit-soft.toml) · [glow](extras/helix/silkcircuit-glow.toml) · [dawn](extras/helix/silkcircuit-dawn.toml)                                                        |
| Herdr                           | [reference](https://herdr.dev/docs/configuration/#theme)                                           | [neon](extras/herdr/silkcircuit-neon.toml) · [vibrant](extras/herdr/silkcircuit-vibrant.toml) · [soft](extras/herdr/silkcircuit-soft.toml) · [glow](extras/herdr/silkcircuit-glow.toml) · [dawn](extras/herdr/silkcircuit-dawn.toml)                                                        |
| Herdr (auto light/dark)         | [reference](https://herdr.dev/docs/configuration/#theme)                                           | [every variant](extras/herdr/silkcircuit.toml)                                                                                                                                                                                                                                              |
| iTerm2                          | [reference](https://iterm2.com/documentation-preferences-profiles-colors.html)                     | [neon](extras/iterm2/silkcircuit-neon.itermcolors) · [vibrant](extras/iterm2/silkcircuit-vibrant.itermcolors) · [soft](extras/iterm2/silkcircuit-soft.itermcolors) · [glow](extras/iterm2/silkcircuit-glow.itermcolors) · [dawn](extras/iterm2/silkcircuit-dawn.itermcolors)                |
| k9s                             | [reference](https://k9scli.io/topics/skins/)                                                       | [neon](extras/k9s/silkcircuit-neon.yaml) · [vibrant](extras/k9s/silkcircuit-vibrant.yaml) · [soft](extras/k9s/silkcircuit-soft.yaml) · [glow](extras/k9s/silkcircuit-glow.yaml) · [dawn](extras/k9s/silkcircuit-dawn.yaml)                                                                  |
| Kitty                           | [reference](https://sw.kovidgoyal.net/kitty/conf/#color-scheme)                                    | [neon](extras/kitty/silkcircuit-neon.conf) · [vibrant](extras/kitty/silkcircuit-vibrant.conf) · [soft](extras/kitty/silkcircuit-soft.conf) · [glow](extras/kitty/silkcircuit-glow.conf) · [dawn](extras/kitty/silkcircuit-dawn.conf)                                                        |
| lazygit                         | [reference](https://github.com/jesseduffield/lazygit/blob/master/docs/Config.md#color-attributes)  | [neon](extras/lazygit/silkcircuit-neon.yml) · [vibrant](extras/lazygit/silkcircuit-vibrant.yml) · [soft](extras/lazygit/silkcircuit-soft.yml) · [glow](extras/lazygit/silkcircuit-glow.yml) · [dawn](extras/lazygit/silkcircuit-dawn.yml)                                                   |
| lsd                             | [reference](https://github.com/lsd-rs/lsd/blob/master/doc/colors.md)                               | [neon](extras/lsd/silkcircuit-neon.yaml) · [vibrant](extras/lsd/silkcircuit-vibrant.yaml) · [soft](extras/lsd/silkcircuit-soft.yaml) · [glow](extras/lsd/silkcircuit-glow.yaml) · [dawn](extras/lsd/silkcircuit-dawn.yaml)                                                                  |
| procs                           | [reference](https://github.com/dalance/procs#configuration)                                        | [neon](extras/procs/silkcircuit-neon.toml) · [vibrant](extras/procs/silkcircuit-vibrant.toml) · [soft](extras/procs/silkcircuit-soft.toml) · [glow](extras/procs/silkcircuit-glow.toml) · [dawn](extras/procs/silkcircuit-dawn.toml)                                                        |
| Slack                           | [reference](https://slack.com/help/articles/205166337-Change-your-Slack-theme)                     | [neon](extras/slack/silkcircuit-neon.txt) · [vibrant](extras/slack/silkcircuit-vibrant.txt) · [soft](extras/slack/silkcircuit-soft.txt) · [glow](extras/slack/silkcircuit-glow.txt) · [dawn](extras/slack/silkcircuit-dawn.txt)                                                             |
| Starship                        | [reference](https://starship.rs/config/#color-palettes)                                            | [neon](extras/starship/silkcircuit-neon.toml) · [vibrant](extras/starship/silkcircuit-vibrant.toml) · [soft](extras/starship/silkcircuit-soft.toml) · [glow](extras/starship/silkcircuit-glow.toml) · [dawn](extras/starship/silkcircuit-dawn.toml)                                         |
| tmux                            | [reference](https://man.openbsd.org/tmux#STYLES)                                                   | [neon](extras/tmux/silkcircuit-neon.conf) · [vibrant](extras/tmux/silkcircuit-vibrant.conf) · [soft](extras/tmux/silkcircuit-soft.conf) · [glow](extras/tmux/silkcircuit-glow.conf) · [dawn](extras/tmux/silkcircuit-dawn.conf)                                                             |
| VS Code                         | [reference](https://code.visualstudio.com/api/extension-guides/color-theme)                        | [neon](extras/vscode/themes/silkcircuit-neon.json) · [vibrant](extras/vscode/themes/silkcircuit-vibrant.json) · [soft](extras/vscode/themes/silkcircuit-soft.json) · [glow](extras/vscode/themes/silkcircuit-glow.json) · [dawn](extras/vscode/themes/silkcircuit-dawn.json)                |
| Warp                            | [reference](https://docs.warp.dev/terminal/appearance/custom-themes)                               | [neon](extras/warp/silkcircuit-neon.yaml) · [vibrant](extras/warp/silkcircuit-vibrant.yaml) · [soft](extras/warp/silkcircuit-soft.yaml) · [glow](extras/warp/silkcircuit-glow.yaml) · [dawn](extras/warp/silkcircuit-dawn.yaml)                                                             |
| WezTerm                         | [reference](https://wezterm.org/config/appearance.html#defining-a-color-scheme-in-a-separate-file) | [neon](extras/wezterm/silkcircuit-neon.toml) · [vibrant](extras/wezterm/silkcircuit-vibrant.toml) · [soft](extras/wezterm/silkcircuit-soft.toml) · [glow](extras/wezterm/silkcircuit-glow.toml) · [dawn](extras/wezterm/silkcircuit-dawn.toml)                                              |
| Windows Terminal                | [reference](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/color-schemes)   | [neon](extras/windows-terminal/silkcircuit-neon.json) · [vibrant](extras/windows-terminal/silkcircuit-vibrant.json) · [soft](extras/windows-terminal/silkcircuit-soft.json) · [glow](extras/windows-terminal/silkcircuit-glow.json) · [dawn](extras/windows-terminal/silkcircuit-dawn.json) |
| Windows Terminal (every scheme) | [reference](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/color-schemes)   | [every variant](extras/windows-terminal/silkcircuit.json)                                                                                                                                                                                                                                   |
| Zellij                          | [reference](https://zellij.dev/documentation/themes)                                               | [neon](extras/zellij/silkcircuit-neon.kdl) · [vibrant](extras/zellij/silkcircuit-vibrant.kdl) · [soft](extras/zellij/silkcircuit-soft.kdl) · [glow](extras/zellij/silkcircuit-glow.kdl) · [dawn](extras/zellij/silkcircuit-dawn.kdl)                                                        |
| Zellij (every theme)            | [reference](https://zellij.dev/documentation/themes)                                               | [every variant](extras/zellij/silkcircuit.kdl)                                                                                                                                                                                                                                              |

<!-- extras:end -->

</details>

### 🎨 Color Palette

The neon variant's core roles. The other four remap the same roles to their own values, listed on the [variant pages](https://hyperb1iss.github.io/silkcircuit/variants/).

|                                                          | Color              | Hex       | Where you see it                 |
| -------------------------------------------------------- | ------------------ | --------- | -------------------------------- |
| ![#12101a](https://placehold.co/20x20/12101a/12101a.png) | Background         | `#12101a` | The page                         |
| ![#f8f8f2](https://placehold.co/20x20/f8f8f2/f8f8f2.png) | Foreground         | `#f8f8f2` | Text and variables               |
| ![#e135ff](https://placehold.co/20x20/e135ff/e135ff.png) | 💜 Electric Purple | `#e135ff` | Keywords, primary accents        |
| ![#ff00ff](https://placehold.co/20x20/ff00ff/ff00ff.png) | 🩷 Pure Pink       | `#ff00ff` | Booleans, floating window titles |
| ![#ff99ff](https://placehold.co/20x20/ff99ff/ff99ff.png) | 🌸 Soft Pink       | `#ff99ff` | Strings                          |
| ![#80ffea](https://placehold.co/20x20/80ffea/80ffea.png) | 💎 Neon Cyan       | `#80ffea` | Functions, links                 |
| ![#ff6ac1](https://placehold.co/20x20/ff6ac1/ff6ac1.png) | 🌺 Hot Coral       | `#ff6ac1` | Numbers, constants               |
| ![#f1fa8c](https://placehold.co/20x20/f1fa8c/f1fa8c.png) | ⚡ Electric Yellow | `#f1fa8c` | Classes, types                   |
| ![#50fa7b](https://placehold.co/20x20/50fa7b/50fa7b.png) | ✅ Success Green   | `#50fa7b` | Success, terminal green          |
| ![#ff6363](https://placehold.co/20x20/ff6363/ff6363.png) | ❌ Error Red       | `#ff6363` | Terminal red, CLI errors         |

## 📸 Screenshot Gallery

<details open>
<summary><b>Neovim</b></summary>
<br>

|                                  Syntax Highlighting                                  |                                         Theme Highlights                                          |
| :-----------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: |
| <img src="assets/screenshots/nvim-lua.png" alt="Lua syntax highlighting" width="400"> | <img src="assets/screenshots/nvim-theme-highlights.png" alt="Theme highlight groups" width="400"> |

</details>

<details open>
<summary><b>VS Code</b></summary>
<br>

|                                                     Neon                                                     |                                                     Soft                                                     |
| :----------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: |
| <img src="extras/vscode/assets/silkcircuit-vscode-neon.png" alt="VS Code with SilkCircuit Neon" width="400"> | <img src="extras/vscode/assets/silkcircuit-vscode-soft.png" alt="VS Code with SilkCircuit Soft" width="400"> |

</details>

<details open>
<summary><b>Helix</b></summary>
<br>

|                                            Neon                                             |                                            Dawn                                             |
| :-----------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------: |
| <img src="assets/screenshots/helix-neon.png" alt="Helix with SilkCircuit Neon" width="400"> | <img src="assets/screenshots/helix-dawn.png" alt="Helix with SilkCircuit Dawn" width="400"> |

</details>

<details open>
<summary><b>Terminal & CLI Tools</b></summary>
<br>

|                               lazygit                                |                                     btop                                      |
| :------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
| <img src="assets/screenshots/lazygit.png" alt="lazygit" width="400"> | <img src="assets/screenshots/btop.png" alt="btop system monitor" width="400"> |

|                                    bat                                     |                                      fzf                                      |
| :------------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
| <img src="assets/screenshots/bat.png" alt="bat syntax viewer" width="400"> | <img src="assets/screenshots/fzf.png" alt="fzf with bat preview" width="400"> |

|                               git log                                |                                    delta                                     |
| :------------------------------------------------------------------: | :--------------------------------------------------------------------------: |
| <img src="assets/screenshots/git-log.png" alt="git log" width="400"> | <img src="assets/screenshots/delta.png" alt="delta diff viewer" width="400"> |

|                                      lsd                                       |                                      procs                                      |
| :----------------------------------------------------------------------------: | :-----------------------------------------------------------------------------: |
| <img src="assets/screenshots/lsd.png" alt="lsd directory listing" width="400"> | <img src="assets/screenshots/procs.png" alt="procs process viewer" width="400"> |

|                                      fastfetch                                       |
| :----------------------------------------------------------------------------------: |
| <img src="assets/screenshots/fastfetch.png" alt="fastfetch system info" width="400"> |

</details>

## 🛠️ Troubleshooting

**🤔 Neovim theme not loading?** Requires Neovim 0.10+ with `vim.opt.termguicolors = true`. Run `:checkhealth silkcircuit`.

**🎭 Colors look wrong?** Your terminal must support true colors (24-bit). Try a different terminal emulator if unsure.

**🏎️ Performance issues?** Set `vim.g.silkcircuit_debug = true` and restart to print the load time. If it stays well over 10ms, open an issue with your plugin list.

**💭 Need help?** [Open an issue](https://github.com/hyperb1iss/silkcircuit/issues) with your config and error output.

## 💖 Contributing

```bash
git clone https://github.com/hyperb1iss/silkcircuit.git
cd silkcircuit
make setup    # install dev dependencies
make build    # regenerate every theme from the palette
make check    # lint, format check, and tests
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers adding a tool or a plugin, and [STYLE_GUIDE.md](STYLE_GUIDE.md) is the whole design language.

## 📜 License

MIT License. See [LICENSE](LICENSE) for details.

---

<div align="center">

If you love SilkCircuit, [buy me a Monster Ultra Violet ⚡](https://ko-fi.com/hyperb1iss)

✦ Built with obsession by <a href="https://hyperbliss.tech"><strong>Hyperbliss Technologies</strong></a> ✦

</div>
