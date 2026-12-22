# Introduction

SilkCircuit is a unified color system for your entire development environment. One palette, consistent semantics, and WCAG AA contrast, from Neovim to VS Code to your terminal to your browser.

## Why SilkCircuit?

### Electric Meets Elegant

SilkCircuit themes Neovim and 30 other tools with the same palette and semantic mappings. Keywords are always purple, functions are always cyan, strings are always pink, whether you're in Neovim, VS Code, or reading a diff in your terminal.

### Performance First

The Neovim theme loads in milliseconds with every integration defined up front. There is no cache to regenerate and nothing to warm. Set `vim.g.silkcircuit_debug = true` to see the time on your own machine.

### Accessibility Built-In

Every variant's text colors clear WCAG AA (4.5:1) on the page, floats, selections and diffs, and the test suite fails if one slips. [Accessibility](/design/accessibility) has the details.

### 5 Variants for Every Mood

| Variant     | Accents        | Best For               |
| ----------- | -------------- | ---------------------- |
| **Neon**    | Electric       | The signature look     |
| **Vibrant** | Saturated      | The purest colors      |
| **Soft**    | Pastel         | Extended sessions      |
| **Glow**    | Pure neon      | Low-light coding       |
| **Dawn**    | Deep, on light | Daytime & bright rooms |

## Features at a Glance

- 🎨 **39 Plugin Integrations**: Defined up front, installed or not
- 🏎️ **Loads in Milliseconds**: No cache, nothing to regenerate
- 👁️ **WCAG AA Compliant**: Validated contrast ratios
- 💾 **Persistent Preferences**: Your variant and glow mode survive across sessions
- 🔮 **Semantic Colors**: Consistent meanings everywhere

## Quick Start

```lua
-- lazy.nvim
{
  "hyperb1iss/silkcircuit",
  lazy = false,
  priority = 1000,
  config = function()
    vim.cmd.colorscheme("silkcircuit")
  end,
}
```

Then switch variants with `:SilkCircuit dawn` or any other variant name.

## Next Steps

- [Installation Guide](/guide/installation): Get SilkCircuit running
- [Configuration](/guide/configuration): Customize your experience
- [Theme Variants](/variants/): Explore all 5 variants
- [Design System](/design/): Understand the color philosophy
