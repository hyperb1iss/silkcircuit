# AstroNvim Integration

Complete AstroNvim setup with SilkCircuit styling.

## Overview

SilkCircuit ships ready-made configs for AstroNvim: the theme itself, matching colors for its Heirline statusline, and optional Neo-tree and lualine setups.

## Installation

From a clone of the repository:

```bash
# The theme, and AstroUI set up to match it
cp extras/astronvim/plugins/{silkcircuit,astroui}.lua ~/.config/nvim/lua/plugins/

# Optional: the Neo-tree setup
cp extras/astronvim/plugins/neo-tree.lua ~/.config/nvim/lua/plugins/
```

The AstroNvim template has its own `plugins/astroui.lua`. If you have edited yours, merge the two instead of copying over it. `lualine-max-effect.lua` replaces the whole statusline, so copy it only if you want [that](#lualine-maximum-effect). `./install.sh` copies the other three and leaves that one to you.

## Included Configurations

### Core Setup

| File                      | Purpose                                        |
| ------------------------- | ---------------------------------------------- |
| `plugins/silkcircuit.lua` | Installs the theme and sets its options        |
| `plugins/astroui.lua`     | Sets the colorscheme and the statusline colors |
| `community.lua`           | A sample community file to borrow from         |

### Component Styling

| File                             | Purpose                   |
| -------------------------------- | ------------------------- |
| `plugins/neo-tree.lua`           | File explorer setup       |
| `plugins/lualine-max-effect.lua` | Maximum effect statusline |

## Files Structure

```
extras/astronvim/
├── README.md
├── community.lua
└── plugins/
    ├── astroui.lua
    ├── lualine-max-effect.lua
    ├── neo-tree.lua
    └── silkcircuit.lua
```

## Configuration Details

### astroui.lua

Sets the colorscheme and hands the active palette to AstroUI's status system:

```lua
return {
  "AstroNvim/astroui",
  dependencies = { "silkcircuit" },
  opts = function(_, opts)
    local sc = require("silkcircuit.contrib.astronvim")
    opts.colorscheme = "silkcircuit"
    opts.status = vim.tbl_deep_extend("force", opts.status or {}, {
      colorscheme = "silkcircuit",
      separators = sc.separators,
      colors = sc.status_colors,
    })
  end,
}
```

### silkcircuit.lua

Installs the theme and passes its options to `setup()`. In short:

```lua
return {
  "hyperb1iss/silkcircuit",
  name = "silkcircuit",
  lazy = false,
  priority = 1000,
  config = function()
    require("silkcircuit").setup({
      transparent = false,
      styles = {
        comments = { italic = true },
        keywords = { italic = false, bold = true },
        functions = { bold = true, italic = true },
      },
    })
  end,
}
```

### Without the copied files

Add the theme to your own `lua/community.lua`, then set `colorscheme = "silkcircuit"` in your AstroUI options:

```lua
return {
  "AstroNvim/astrocommunity",
  { "hyperb1iss/silkcircuit", name = "silkcircuit" },
}
```

## Lualine Maximum Effect

The included config swaps Heirline for a busier lualine:

- Mode, Git branch, relative path and diagnostics
- Macro recording and search count
- The active LSP clients, encoding and line endings
- Progress through the file, and a clock
- A tab bar along the top

```bash
cp extras/astronvim/plugins/lualine-max-effect.lua ~/.config/nvim/lua/plugins/
```

It turns Heirline off, and Heirline's buffer tabline goes with it. Delete the file and restart to go back.

## Neo-tree Styling

The colors come with the theme, so they apply with or without the copied file:

- **Directories**: Purple
- **Files**: Your icon plugin's colors, cyan for anything it doesn't know
- **Git status**: Green for added, yellow for modified, pink for deleted, red for conflicts
- **Untracked**: Muted purple italics

## Switching Variants

At runtime:

```vim
:SilkCircuit dawn
```

The choice is saved. To fix the variant in your config instead, add it to the `setup()` call in `plugins/silkcircuit.lua`:

```lua
require("silkcircuit").setup({
  variant = "dawn",  -- neon, vibrant, soft, glow, dawn
})
```

## Customization

Theme options go in the `setup()` call in `plugins/silkcircuit.lua`. To override single highlight groups, treesitter and plugin groups included, use AstroUI's `highlights` table. Inside the `opts` function in `plugins/astroui.lua`, add:

```lua
opts.highlights = {
  silkcircuit = function()
    local colors = require("silkcircuit").get_colors()
    return {
      ["@comment"] = { fg = colors.fg_dark, italic = true },
      TelescopeBorder = { fg = colors.cyan, bg = colors.bg_highlight },
    }
  end,
}
```

## Troubleshooting

### Theme not loading

1. Verify installation: `:Lazy`
2. Check `plugins/astroui.lua` sets `colorscheme = "silkcircuit"`
3. Load it by hand to see any error: `:colorscheme silkcircuit`

### Lualine not styled

This only applies to the maximum effect config, since AstroNvim uses Heirline. Ensure SilkCircuit loads before Lualine:

```lua
priority = 1000,  -- Load first
lazy = false,     -- Don't lazy load
```

### Neo-tree icons missing

Install a Nerd Font and configure your terminal to use it.
