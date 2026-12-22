# Theme Variants

SilkCircuit offers five distinct variants, each tuned for different environments and preferences.

## Overview

| Variant     | Background | Accents   | Best For               |
| ----------- | ---------- | --------- | ---------------------- |
| **Neon**    | `#12101a`  | Electric  | The signature look     |
| **Vibrant** | `#0f0c1a`  | Saturated | The purest colors      |
| **Soft**    | `#1a1626`  | Pastel    | Extended sessions      |
| **Glow**    | `#0a0816`  | Pure neon | Low-light environments |
| **Dawn**    | `#faf8ff`  | Deep      | Bright rooms & daytime |

## Switching Variants

### Via Configuration

```lua
require("silkcircuit").setup({
  variant = "dawn",  -- or "neon", "vibrant", "soft", "glow"
})
```

A variant set here wins over a saved one on every start.

### At Runtime

```vim
:SilkCircuit neon
:SilkCircuit vibrant
:SilkCircuit soft
:SilkCircuit glow
:SilkCircuit dawn
```

Your choice is saved for future sessions, as long as `setup()` doesn't name a variant.

## Variant Comparison

### Dark Variants

All dark variants share the same semantic color mappings. Only the exact shades and backgrounds differ:

- **Neon**: The signature palette, electric purple and cyan
- **Vibrant**: Magenta keywords and mint-cyan functions on a deeper background
- **Soft**: Gentler colors for marathon coding sessions
- **Glow**: Ultra-dark backgrounds with pure neon colors for maximum contrast

### Light Variant

**Dawn** is a complete light theme with inverted colors optimized for bright environments:

- Light purple-tinted backgrounds
- Deep, saturated accent colors for contrast
- Same semantic color meanings (purple = keywords, cyan = functions)

## Choosing Your Variant

::: tip When to Use Each Variant

**Neon**: When you want maximum visual impact and are working in a dark room.

**Vibrant**: When you want the purest colors, with keywords and functions far apart.

**Soft**: For long coding sessions, especially late at night.

**Glow**: In very dark environments or when using high-contrast monitors.

**Dawn**: During daytime, in well-lit rooms, or when working outdoors.
:::

## Learn More

Explore each variant in detail:

- [Neon Variant](/variants/neon)
- [Vibrant Variant](/variants/vibrant)
- [Soft Variant](/variants/soft)
- [Glow Variant](/variants/glow)
- [Dawn Variant](/variants/dawn)
