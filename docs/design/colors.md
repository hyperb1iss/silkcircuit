# Color System

SilkCircuit's color system provides consistent, accessible colors across all five variants.

## Variant Color Palettes

### Neon

**Backgrounds:**

| Element   | Hex       | Usage             |
| --------- | --------- | ----------------- |
| Base      | `#12101a` | Editor background |
| Dark      | `#0a0812` | Sidebar, panels   |
| Highlight | `#1a162a` | Cursorline        |
| Statusbar | `#1d1a2d` | Statusline, tabs  |
| Float     | `#221e32` | Popups, menus     |
| Divider   | `#39305c` | Separators, edges |

**Primary Colors:**

| Color     | Hex       | Usage                  |
| --------- | --------- | ---------------------- |
| Purple    | `#e135ff` | Keywords, control flow |
| Cyan      | `#80ffea` | Functions, methods     |
| Pink      | `#ff00ff` | Tags, booleans         |
| Pink Soft | `#ff99ff` | Strings                |
| Coral     | `#ff6ac1` | Numbers, constants     |
| Yellow    | `#f1fa8c` | Classes, types         |

### Vibrant

**Backgrounds:**

| Element   | Hex       | Usage             |
| --------- | --------- | ----------------- |
| Base      | `#0f0c1a` | Editor background |
| Dark      | `#08060f` | Sidebar, panels   |
| Highlight | `#151026` | Cursorline        |
| Statusbar | `#1a142d` | Statusline, tabs  |
| Float     | `#1e1834` | Popups, menus     |
| Divider   | `#3b2d6a` | Separators, edges |

**Primary Colors:**

| Color     | Hex       | Usage                  |
| --------- | --------- | ---------------------- |
| Purple    | `#ff00ff` | Keywords, control flow |
| Cyan      | `#00ffcc` | Functions, methods     |
| Pink      | `#ff00cc` | Tags, booleans         |
| Pink Soft | `#ff99ff` | Strings                |
| Coral     | `#ff5fa8` | Numbers, constants     |
| Yellow    | `#ffcc00` | Classes, types         |

### Soft

**Backgrounds:**

| Element   | Hex       | Usage             |
| --------- | --------- | ----------------- |
| Base      | `#1a1626` | Editor background |
| Dark      | `#141220` | Sidebar, panels   |
| Highlight | `#201b30` | Cursorline        |
| Statusbar | `#252036` | Statusline, tabs  |
| Float     | `#2b253d` | Popups, menus     |
| Divider   | `#403660` | Separators, edges |

**Primary Colors:**

| Color     | Hex       | Usage                  |
| --------- | --------- | ---------------------- |
| Purple    | `#e892ff` | Keywords, control flow |
| Cyan      | `#99ffee` | Functions, methods     |
| Pink      | `#ff99ff` | Tags, booleans         |
| Pink Soft | `#ffc2ff` | Strings                |
| Coral     | `#ff99dd` | Numbers, constants     |
| Yellow    | `#ffe699` | Classes, types         |

### Glow (Maximum contrast)

**Backgrounds:**

| Element   | Hex       | Usage             |
| --------- | --------- | ----------------- |
| Base      | `#0a0816` | Editor background |
| Dark      | `#000000` | Sidebar, panels   |
| Highlight | `#1a0033` | Cursorline        |
| Statusbar | `#20003d` | Statusline, tabs  |
| Float     | `#250047` | Popups, menus     |
| Divider   | `#49008f` | Separators, edges |

**Primary Colors:**

| Color     | Hex       | Usage                  |
| --------- | --------- | ---------------------- |
| Purple    | `#d633ff` | Keywords, control flow |
| Cyan      | `#00ffff` | Functions, methods     |
| Pink      | `#ff00ff` | Tags, booleans         |
| Pink Soft | `#ff99ff` | Strings                |
| Coral     | `#ff66ff` | Numbers, constants     |
| Yellow    | `#ffff00` | Classes, types         |

### Dawn (Light theme)

**Backgrounds:**

| Element   | Hex       | Usage             |
| --------- | --------- | ----------------- |
| Base      | `#faf8ff` | Editor background |
| Dark      | `#f4f0ff` | Sidebar, panels   |
| Highlight | `#f7f4ff` | Cursorline        |
| Statusbar | `#ded3f8` | Statusline, tabs  |
| Float     | `#e8dffd` | Popups, menus     |
| Divider   | `#cfc2ee` | Separators, edges |

**Primary Colors:**

| Color     | Hex       | Usage                  |
| --------- | --------- | ---------------------- |
| Purple    | `#7e2bd5` | Keywords, control flow |
| Cyan      | `#006e72` | Functions, methods     |
| Pink      | `#b40077` | Tags, booleans         |
| Pink Soft | `#9e4087` | Strings                |
| Coral     | `#b42a74` | Numbers, constants     |
| Yellow    | `#796100` | Classes, types         |

## Text and Secondary Colors

| Color           | Neon      | Vibrant   | Soft      | Glow      | Dawn      |
| --------------- | --------- | --------- | --------- | --------- | --------- |
| Foreground      | `#f8f8f2` | `#f8f8f2` | `#f8f8f2` | `#ffffff` | `#2b2540` |
| Foreground Dark | `#e9d5ff` | `#e9d5ff` | `#e9d5ff` | `#cc66ff` | `#5a4d6e` |
| Purple Muted    | `#9580ff` | `#b366ff` | `#b199ff` | `#cc66ff` | `#7353a9` |
| Gray            | `#768d8d` | `#728989` | `#7e9494` | `#818181` | `#686177` |
| Cyan Bright     | `#5fffff` | `#00ffff` | `#88ffff` | `#00d9ff` | `#006388` |
| Pink Bright     | `#ff69ff` | `#ff66ff` | `#ffb3ff` | `#ff66ff` | `#b02f7a` |
| Green Bright    | `#86fba8` | `#66ff99` | `#66ff99` | `#66ff66` | `#247148` |
| Blue            | `#82aaff` | `#6699ff` | `#92aaff` | `#0099ff` | `#1454dc` |

Foreground Dark carries operators and punctuation, Purple Muted carries comments, and Gray carries line numbers. [Semantic Colors](/design/semantic) maps the rest.

## Selection and Diff Surfaces

| Surface        | Neon      | Vibrant   | Soft      | Glow      | Dawn      |
| -------------- | --------- | --------- | --------- | --------- | --------- |
| Selection      | `#24016b` | `#20025e` | `#2d017f` | `#10005f` | `#b4f1ff` |
| Word highlight | `#1d074b` | `#190643` | `#25095b` | `#0e0342` | `#d0f4ff` |
| Added line     | `#01270d` | `#00220a` | `#042f12` | `#011e08` | `#dcfce7` |
| Changed line   | `#0a1a45` | `#08163f` | `#0c2355` | `#001c26` | `#dbeafe` |
| Removed line   | `#490310` | `#42010d` | `#580315` | `#39010b` | `#fee2e2` |
| Changed text   | `#400244` | `#39003d` | `#4b0250` | `#34002c` | `#fdd8ff` |

These slide in under syntax that is already on the line, and every syntax color has to stay readable on them. That leaves no room to stand out by lightness, so they stand out by saturation and hue instead. [Accessibility](/design/accessibility#selections-diffs-and-dividers) explains the limit.

## Universal Supporting Colors

These colors maintain semantic meaning across all variants:

### Success

| Variant | Hex       | Usage                   |
| ------- | --------- | ----------------------- |
| Neon    | `#50fa7b` | Git add, success states |
| Vibrant | `#00ff66` | Git add, success states |
| Soft    | `#66ff99` | Git add, success states |
| Glow    | `#00ff00` | Git add, success states |
| Dawn    | `#1d6e46` | Git add, success states |

### Warning

| Variant | Hex       | Usage             |
| ------- | --------- | ----------------- |
| Neon    | `#f1fa8c` | Caution, modified |
| Vibrant | `#ffcc00` | Caution, modified |
| Soft    | `#ffe699` | Caution, modified |
| Glow    | `#ffff00` | Caution, modified |
| Dawn    | `#796100` | Caution, modified |

### Error

| Variant | Hex       | Usage             |
| ------- | --------- | ----------------- |
| Neon    | `#ff6363` | Errors, deletions |
| Vibrant | `#ff3366` | Errors, deletions |
| Soft    | `#ff6677` | Errors, deletions |
| Glow    | `#ff2244` | Errors, deletions |
| Dawn    | `#c1272d` | Errors, deletions |

### Diagnostics and Git

Neovim and Helix take diagnostics and diff markers from these roles, and the Git config uses the three Git ones. VS Code uses the success, warning and error colors above, plus Info and Git changed from this table.

| Role        | Neon      | Vibrant   | Soft      | Glow      | Dawn      |
| ----------- | --------- | --------- | --------- | --------- | --------- |
| Error       | `#ff5874` | `#ff5874` | `#ff5874` | `#ff2244` | `#c1272d` |
| Warning     | `#ecc48d` | `#ecc48d` | `#ecc48d` | `#ffff00` | `#796100` |
| Info        | `#82aaff` | `#82aaff` | `#82aaff` | `#00ffff` | `#1454dc` |
| Hint        | `#7fdbca` | `#7fdbca` | `#7fdbca` | `#66ffff` | `#006e72` |
| Git added   | `#addb67` | `#addb67` | `#addb67` | `#00ff00` | `#1d6e46` |
| Git changed | `#82aaff` | `#82aaff` | `#82aaff` | `#00ffff` | `#1454dc` |
| Git deleted | `#ff5874` | `#ff5874` | `#ff5874` | `#ff2244` | `#c1272d` |

### Accents

| Role                 | Neon      | Vibrant   | Soft      | Glow      | Dawn      |
| -------------------- | --------- | --------- | --------- | --------- | --------- |
| Focus ring           | `#5fffff` | `#00ffff` | `#88ffff` | `#00d9ff` | `#7e2bd5` |
| Button hover         | `#ff69ff` | `#ff66ff` | `#ffb3ff` | `#ff66ff` | `#b40077` |
| Debugging, conflicts | `#ff6ac1` | `#ff5fa8` | `#ff99dd` | `#ff66ff` | `#b40077` |

VS Code's focus rings, button hovers and debug bar use these three roles: `accent_border`, `accent_hover` and `accent_warm`. `palette/silkcircuit-<variant>.json` has every role in hex, RGB and HSL.

## Interactive States

| State         | Behavior                                              |
| ------------- | ----------------------------------------------------- |
| **Hover**     | Add 10% brightness to base color                      |
| **Active**    | Invert foreground/background                          |
| **Focus**     | Add cyan glow (`0 0 0 2px #80ffea40`), purple on Dawn |
| **Disabled**  | 50% opacity                                           |
| **Selection** | Solid indigo, or aqua on Dawn                         |

## CSS Variables

```css
/* Dark theme (Neon variant) */
:root {
  --sc-purple: #e135ff;
  --sc-purple-muted: #9580ff;
  --sc-cyan: #80ffea;
  --sc-pink: #ff00ff;
  --sc-pink-soft: #ff99ff;
  --sc-coral: #ff6ac1;
  --sc-yellow: #f1fa8c;
  --sc-green: #50fa7b;
  --sc-red: #ff6363;
  --sc-bg: #12101a;
  --sc-bg-dark: #0a0812;
  --sc-bg-highlight: #1a162a;
  --sc-fg: #f8f8f2;
}

/* Light theme (Dawn variant) */
:root.dawn {
  --sc-purple: #7e2bd5;
  --sc-purple-muted: #7353a9;
  --sc-cyan: #006e72;
  --sc-pink: #b40077;
  --sc-pink-soft: #9e4087;
  --sc-coral: #b42a74;
  --sc-yellow: #796100;
  --sc-green: #1d6e46;
  --sc-red: #c1272d;
  --sc-bg: #faf8ff;
  --sc-bg-dark: #f4f0ff;
  --sc-bg-highlight: #f7f4ff;
  --sc-fg: #2b2540;
}
```
