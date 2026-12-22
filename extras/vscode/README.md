# 💜⚡ SilkCircuit: Electric Dreams for VSCode 🌃

<div align="center">

[![VSCode](https://img.shields.io/badge/VSCode-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![License](https://img.shields.io/badge/License-MIT-ff79c6?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](https://github.com/hyperb1iss/silkcircuit/blob/main/LICENSE)
[![Theme](https://img.shields.io/badge/Theme-SilkCircuit-e135ff?style=for-the-badge&logo=paintbrush&logoColor=white)](https://github.com/hyperb1iss/silkcircuit)
[![WCAG](https://img.shields.io/badge/WCAG%20AA-Compliant-50fa7b?style=for-the-badge&logo=accessibility&logoColor=white)](https://www.w3.org/WAI/WCAG21/quickref/)
[![Variants](https://img.shields.io/badge/5%20Variants-Neon%20|%20Vibrant%20|%20Soft%20|%20Glow%20|%20Dawn-ffb86c?style=for-the-badge&logo=swatchbook&logoColor=white)](#-available-themes)

🌌 _Pure electric energy with vibrant purples, blazing pinks, and neon accents for Visual Studio Code_ 🎆

[⚡ Installation](#-installation) • [💜 Features](#-features) • [🎨 Themes](#-available-themes) • [⚙️ Customization](#-true-glow-effects-advanced)

</div>

## 🎭 Overview

SilkCircuit pumps maximum visual voltage through your VSCode editor. Electric purples 💜, blazing pinks 🌸, and neon cyans 💎 create a coding environment that's both striking and readable. Engineered for professional development with WCAG AA contrast compliance.

## 💎 Features

- ⚡ **Electric Color System**: Vibrant palette with semantic color mappings
- 👁️ **WCAG AA Compliant**: Validated contrast ratios for extended coding sessions
- 🎛️ **5 Theme Variants**: Neon, Vibrant, Soft, Glow (ultra-dark), and Dawn (light)
- 💻 **Language Optimized**: Perfect for JS/TS, Python, Rust, Go, CSS, JSON, Markdown
- 🎨 **Full Syntax Coverage**: Every token type beautifully highlighted
- 📦 **Marketplace Ready**: One-click installation from VSCode Extensions

## 🎨 Available Themes

### ⚡ SilkCircuit Neon

Maximum intensity electric colors - the original SilkCircuit experience

- Pure saturated neon colors (#e135ff, #ff00ff, #80ffea)
- Maximum contrast and vibrancy
- Perfect for those who love bold aesthetics

### ⚡ SilkCircuit Vibrant

Pure saturation on a darker canvas

- Magenta keywords (#ff00ff) and electric cyan functions (#00ffcc)
- Darker background than Neon (#0f0c1a)
- The same soft pink strings as Neon (#ff99ff)

### 🌸 SilkCircuit Soft

Gentle on the eyes for all-day coding

- Softer tints of the Neon colors (#e892ff, #99ffee)
- Comfortable for extended use
- Maintains the SilkCircuit aesthetic

### 🌌 SilkCircuit Glow

Pure neon on near-black, for maximum contrast

- The darkest background of the five (#0a0816)
- Pure cyan functions (#00ffff) and white text
- For text that really glows, see [True Glow Effects](#-true-glow-effects-advanced)

### 🌅 SilkCircuit Dawn

The light theme, for daylight and bright rooms

- Electric purple and teal accents on soft lavender backgrounds
- The only variant registered as a light theme (`uiTheme: vs`)
- Same semantic colors as the dark variants, deepened to hold contrast

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="https://github.com/hyperb1iss/silkcircuit/raw/HEAD/extras/vscode/assets/silkcircuit-vscode-neon.png" alt="SilkCircuit Neon in VSCode" width="100%" />
      <br/>
      <sub><b>Neon</b>, maximum intensity</sub>
    </td>
    <td align="center" width="50%">
      <img src="https://github.com/hyperb1iss/silkcircuit/raw/HEAD/extras/vscode/assets/silkcircuit-vscode-vibrant.png" alt="SilkCircuit Vibrant in VSCode" width="100%" />
      <br/>
      <sub><b>Vibrant</b>, pure saturation on a darker canvas</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="https://github.com/hyperb1iss/silkcircuit/raw/HEAD/extras/vscode/assets/silkcircuit-vscode-soft.png" alt="SilkCircuit Soft in VSCode" width="100%" />
      <br/>
      <sub><b>Soft</b>, gentle tints</sub>
    </td>
    <td align="center" width="50%">
      <img src="https://github.com/hyperb1iss/silkcircuit/raw/HEAD/extras/vscode/assets/silkcircuit-vscode-glow.png" alt="SilkCircuit Glow in VSCode" width="100%" />
      <br/>
      <sub><b>Glow</b>, pure neon on near-black</sub>
    </td>
  </tr>
</table>

Dawn is not pictured. Install it and switch with "Preferences: Color Theme" to see it.

## 📁 Files

- `themes/silkcircuit-neon.json` - Main theme file
- `themes/silkcircuit-vibrant.json` - Saturated, darker variant
- `themes/silkcircuit-soft.json` - Gentler variant
- `themes/silkcircuit-glow.json` - Ultra-dark variant
- `themes/silkcircuit-dawn.json` - Light variant
- `package.json` - VSCode extension manifest
- `README.md` - This file

## ⚡ Installation

### 📦 From VSCode Marketplace (Recommended)

1. Open VSCode Extensions panel (`Ctrl+Shift+X` or `Cmd+Shift+X`)
2. Search for **"SilkCircuit Theme"**
3. Click **Install** on the official extension by **hyperb1iss**
4. Open Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
5. Type **"Preferences: Color Theme"**
6. Select your preferred SilkCircuit variant

### ⚡ Quick Install via Command Line

```bash
code --install-extension hyperb1iss.silkcircuit-theme
```

### 🔧 Manual Installation

1. With VSCode open, copy the entire `vscode/` folder to its extensions directory. A folder copied in while VSCode is closed goes unnoticed:
   - **Windows**: `%USERPROFILE%\.vscode\extensions\silkcircuit-theme\`
   - **macOS**: `~/.vscode/extensions/silkcircuit-theme/`
   - **Linux**: `~/.vscode/extensions/silkcircuit-theme/`
2. Restart VSCode
3. `Ctrl+Shift+P` → "Preferences: Color Theme"
4. Select your preferred SilkCircuit variant

## 💡 True Glow Effects (Advanced)

VSCode themes are static JSON - no real glow effects possible. For actual glowing text:

### Using Custom CSS Extension

1. Install "Custom CSS and JS Loader" extension
2. Add to settings.json:

```json
{
  "vscode_custom_css.imports": ["file:///path/to/silkcircuit-glow.css"]
}
```

3. Create `silkcircuit-glow.css`. Every token glows in its own color, so this works with any variant:

```css
.view-line span[class*="mtk"] {
  text-shadow:
    0 0 5px currentColor,
    0 0 10px currentColor;
}
```

4. Run "Reload Custom CSS and JS" from the Command Palette, then restart VSCode

The extension patches VSCode's own files, so it needs permission to write to them, and VSCode may warn that the installation looks corrupt.

## 💜 Color Palette

Neon, the default variant:

<div align="center">

| Color      | Hex       | Preview                                                  | Usage                   |
| ---------- | --------- | -------------------------------------------------------- | ----------------------- |
| Background | `#12101a` | ![#12101a](https://placehold.co/20x20/12101a/12101a.png) | Editor background       |
| Foreground | `#f8f8f2` | ![#f8f8f2](https://placehold.co/20x20/f8f8f2/f8f8f2.png) | Default text, variables |
| Purple     | `#e135ff` | ![#e135ff](https://placehold.co/20x20/e135ff/e135ff.png) | Keywords, attributes    |
| Soft pink  | `#ff99ff` | ![#ff99ff](https://placehold.co/20x20/ff99ff/ff99ff.png) | Strings                 |
| Cyan       | `#80ffea` | ![#80ffea](https://placehold.co/20x20/80ffea/80ffea.png) | Functions               |
| Green      | `#50fa7b` | ![#50fa7b](https://placehold.co/20x20/50fa7b/50fa7b.png) | Added lines             |
| Yellow     | `#f1fa8c` | ![#f1fa8c](https://placehold.co/20x20/f1fa8c/f1fa8c.png) | Types, classes          |
| Coral      | `#ff6ac1` | ![#ff6ac1](https://placehold.co/20x20/ff6ac1/ff6ac1.png) | Numbers, constants      |

</div>

### 🎛️ Variant Colors

| Element   | Neon      | Vibrant   | Soft      | Glow      | Dawn      |
| --------- | --------- | --------- | --------- | --------- | --------- |
| Keywords  | `#e135ff` | `#ff00ff` | `#e892ff` | `#d633ff` | `#7e2bd5` |
| Strings   | `#ff99ff` | `#ff99ff` | `#ffc2ff` | `#ff99ff` | `#9e4087` |
| Functions | `#80ffea` | `#00ffcc` | `#99ffee` | `#00ffff` | `#006e72` |
| Comments  | `#9580ff` | `#b366ff` | `#b199ff` | `#cc66ff` | `#7353a9` |

## 📝 Technical Notes

- **Theme Format**: VSCode color theme JSON
- **Base**: `vs-dark` UI theme, `vs` for Dawn
- **Scope**: Full syntax highlighting
- **Languages**: Optimized for JS/TS, Python, Rust, Go, CSS, JSON, Markdown
- **WCAG**: AA compliant contrast ratios

## 🌃 Complete Environment Setup

SilkCircuit is a full ecosystem: editor, terminal, system tools, and even your browser, designed to feel cohesive everywhere.

### 💻 Ecosystem at a glance

- **Editor themes**
  - **Neovim**: Full theme with 39 plugin integrations · repo: <https://github.com/hyperb1iss/silkcircuit>
    - Integrations live in `lua/silkcircuit/integrations/`
  - **Lualine**: `lua/lualine/themes/silkcircuit.lua` + sample config `extras/lualine-config.lua`
  - **Helix** themes: `extras/helix/silkcircuit-{neon,vibrant,soft,glow,dawn}.toml`
- **Terminals**
  - Kitty, Alacritty, Ghostty, WezTerm, Warp, foot, iTerm2, Windows Terminal
  - Every one at `extras/<terminal>/silkcircuit-{neon,vibrant,soft,glow,dawn}.<ext>`
- **Multiplexers**
  - **tmux**, **Zellij**, **Herdr**
- **CLI & Git**
  - **fzf** theme: `extras/fzf/silkcircuit-{neon,vibrant,soft,glow,dawn}.sh`
  - **git** colors plus a delta feature block: `extras/git/silkcircuit-*.gitconfig`
  - **bat**, **lsd**, **procs**, **starship**, **fastfetch**, **atuin**, **lazygit**, **dircolors**, **Claude Code**
- **System tools**
  - **btop** themes: `extras/btop/silkcircuit-{neon,vibrant,soft,glow,dawn}.theme`
  - **k9s** skins, **dmesg** colors, **COSMIC Desktop** themes
- **Browsers & Apps**
  - **Chrome**: `extras/chrome-theme/` (see `extras/chrome-theme/README.md`)
  - **Slack**: `extras/slack/silkcircuit-{neon,vibrant,soft,glow,dawn}.txt`
- **Astronvim**
  - Turn-key setup in `extras/astronvim/` with `community.lua` and tailored plugins
- **Avante.nvim**
  - Prompt/theme config: `extras/avante-config.lua`

All cross-platform extras live in `extras/`. See `extras/README.md` for install notes.

### 🪄 Quick start

```bash
# Get the complete SilkCircuit experience
git clone https://github.com/hyperb1iss/silkcircuit.git
cd silkcircuit/extras

# See ./README.md in this directory for detailed setup instructions per integration
```

## 🔧 Troubleshooting

**🤔 Theme not applying?**

- 🔄 Reload VSCode window (`Ctrl+Shift+P` → "Developer: Reload Window")
- 🎨 Check color theme setting in preferences
- 💻 Ensure your monitor supports true colors

**🎭 Colors look different?**

- 🖥️ Verify monitor color profile settings
- 💡 Check display brightness and contrast
- 📺 Test on different display if available

**💭 Need help?**

- 📬 Check [Issues](https://github.com/hyperb1iss/silkcircuit/issues)
- 💜 Include VSCode version and OS details
- 📸 Screenshots help with visual issues

## 💖 Contributing

Contributions welcome! Found a bug or want to suggest improvements?

1. 🔀 Fork the [main repository](https://github.com/hyperb1iss/silkcircuit)
2. 🌿 Create a feature branch
3. ⚡ Make your changes
4. 📬 Submit a pull request

For VSCode theme issues, please include:

- VSCode version
- Operating system
- Theme variant being used
- Screenshots of the issue

## 📜 License

MIT License - see [LICENSE](LICENSE) for details.

---

<div align="center">

Created by [Stefanie Jane 🌠](https://github.com/hyperb1iss)

If you love SilkCircuit, [buy me a Monster Ultra Violet ⚡](https://ko-fi.com/hyperb1iss)

**💜 Star the repo if SilkCircuit electrifies your code!**

</div>
