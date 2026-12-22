# SilkCircuit Chrome Theme

Electric meets elegant. The full SilkCircuit experience for Chrome and Chromium-based browsers.

## Variants

| Variant     | Description                                                           |
| ----------- | --------------------------------------------------------------------- |
| **Neon**    | The original, neon purples and glowing cyan on deep dark canvas       |
| **Vibrant** | Pure electric intensity, maximum saturation on ultra-dark backgrounds |
| **Soft**    | Gentle glow, softer colors for extended sessions                      |
| **Glow**    | Maximum contrast, pure neon on void-black                             |
| **Dawn**    | Light theme, electric accents on soft lavender backgrounds            |

Each variant is a standalone Chrome extension in its own directory.

## Installation

### Browser Theme

1. Open `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the variant directory you want (e.g., `silkcircuit-neon/`)
5. The theme applies immediately

To switch variants, remove the current theme and load a different one.

### DevTools Theme

Each variant includes a `devtools-theme.css` targeting modern Chrome DevTools (CM6 + `--sys-color-*` tokens).

Chrome 131 removed the DevTools experiment that let extensions load custom stylesheets, so current Chrome has no supported way to load this file.

### Chrome Internal Pages

Each variant includes a `chrome-pages.css` for theming `chrome://settings`, `chrome://extensions`, and other internal pages.

Chrome keeps extensions off its own pages, so [Stylus](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne) from the store cannot apply it as is.

1. Follow [the Stylus guide](https://github.com/openstyles/stylus/discussions/1768) to turn on the Chrome flag and build a copy of Stylus that can reach `chrome://` pages. That guide is from an older Stylus, so its last step differs: build with `pnpm build-chrome-mv3`. We have not tested the result.
2. Click the Stylus icon → "Manage"
3. Create new style → import `chrome-pages.css` from your variant, which already names the pages it covers

## What's Themed

### Browser Chrome (manifest.json)

Every available Chrome theme API surface is covered:

- Frame and toolbar colors (active, inactive, incognito states)
- Address bar (omnibox) background and text
- Tab text and background colors (all states)
- Toolbar button icon tinting
- Bookmark bar text
- New Tab Page background, text, links, and header
- Custom NTP background image (circuit-trace pattern)
- Tab group color palette (all 9 color slots)
- White/alternate Google logo for dark variants

### DevTools (devtools-theme.css)

Modern selectors targeting Chrome 2025+:

- `--sys-color-*` custom properties for complete UI theming
- `.token-*` classes for CodeMirror 6 syntax highlighting
- Panel-specific styling (Console, Network, Elements, Sources)
- Console ANSI color overrides
- Custom scrollbars and selection colors
- CM5 fallback selectors for older Chrome versions

### Chrome Pages (chrome-pages.css)

Full `--cr-*` variable overrides:

- Buttons, toggles, checkboxes, sliders, inputs
- Cards, dialogs, toasts, menus
- Search fields, tabs, toolbars
- Shadows, separators, scrollbars
- Settings, Extensions, Downloads, History, Bookmarks, Flags pages

## Regenerating

Themes are generated from the canonical SilkCircuit palette:

```bash
make chrome
# or
python3 scripts/generate_chrome_themes.py
```

## Compatibility

- Chrome 88+
- Chromium-based browsers (Edge, Brave, Vivaldi, etc.)

## License

MIT, the same license as the SilkCircuit Neovim theme.
