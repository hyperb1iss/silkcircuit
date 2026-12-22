# Reference

Complete reference documentation for SilkCircuit.

## Quick Links

| Section                                   | Description                      |
| ----------------------------------------- | -------------------------------- |
| [Commands](/reference/commands)           | All available Vim commands       |
| [Colors](/reference/colors)               | Complete color palette reference |
| [Highlight Groups](/reference/highlights) | Neovim highlight group mappings  |
| [Health Check](/reference/health)         | Diagnostics and troubleshooting  |

## API Reference

### Setup Function

```lua
require("silkcircuit").setup({
  -- Options
})
```

Optional. Each call starts again from the defaults below rather than adding to the last one.

### Configuration Options

| Option            | Type     | Default         | Description                |
| ----------------- | -------- | --------------- | -------------------------- |
| `variant`         | string   | `"neon"`        | Theme variant              |
| `transparent`     | boolean  | `false`         | Transparent background     |
| `terminal_colors` | boolean  | `true`          | Configure terminal colors  |
| `dim_inactive`    | boolean  | `false`         | Dim inactive windows       |
| `styles`          | table    | comments italic | Syntax styling options     |
| `integrations`    | table    | all 39 enabled  | Plugin integrations        |
| `on_highlights`   | function | `nil`           | Custom highlights callback |

### Styles Options

```lua
styles = {
  comments = { italic = true },
  keywords = { bold = true },
  functions = { bold = true, italic = true },
  variables = {},
  strings = { italic = true },
}
```

The other keys are `operators`, `booleans`, `types` and `constants`.

Available style attributes:

- `italic`: Render in italic
- `bold`: Render in bold
- `underline`: Add underline
- `strikethrough`: Add strikethrough

Any other attribute `nvim_set_hl()` takes works too, and `false` removes one.

### Custom Highlights

```lua
on_highlights = function(highlights, colors)
  -- Access theme colors
  highlights.Function = { fg = colors.cyan, bold = true }

  -- Custom colors
  highlights.MyGroup = { fg = "#ff00ff", bg = "#000000" }
end
```

The callback runs after every integration, so it can change Tree-sitter, LSP and plugin groups too. See [Custom Highlights](/guide/configuration#custom-highlights).

### Available Colors

The `colors` table in `on_highlights` includes:

| Color       | Description            |
| ----------- | ---------------------- |
| `purple`    | Keywords, control flow |
| `cyan`      | Functions, methods     |
| `pink`      | Tags, booleans         |
| `pink_soft` | Strings                |
| `coral`     | Numbers, constants     |
| `yellow`    | Classes, types         |
| `green`     | Success                |
| `red`       | Errors                 |
| `gray`      | Line numbers, glyphs   |
| `comment`   | Comments (purple)      |
| `bg`        | Background             |
| `fg`        | Foreground             |

`:h silkcircuit-customization` lists every key, and [Colors](/reference/colors) has the hex values.

### Functions

| Function                               | Returns or does                               |
| -------------------------------------- | --------------------------------------------- |
| `require("silkcircuit").setup(opts)`   | Merges `opts` over the defaults               |
| `require("silkcircuit").load()`        | Applies the theme, as `:colorscheme` does     |
| `require("silkcircuit").colorscheme()` | The same as `load()`                          |
| `require("silkcircuit").get_colors()`  | The active variant's color table              |
| `require("silkcircuit").compile()`     | Nothing. The compiled cache was removed in v2 |

[Commands](/reference/commands#lua-api) has examples.

## Module Reference

### Core Modules

| Module                 | Purpose                  |
| ---------------------- | ------------------------ |
| `silkcircuit`          | Main entry point         |
| `silkcircuit.config`   | Configuration management |
| `silkcircuit.theme`    | Highlight definitions    |
| `silkcircuit.variants` | Every variant's colors   |
| `silkcircuit.palette`  | Semantic color roles     |

### Utility Modules

| Module                     | Purpose                        |
| -------------------------- | ------------------------------ |
| `silkcircuit.util`         | Applying highlights            |
| `silkcircuit.utils.colors` | Color math and contrast ratios |
| `silkcircuit.glow`         | Glow mode                      |
| `silkcircuit.commands`     | Vim commands                   |
| `silkcircuit.health`       | Health checks                  |
| `silkcircuit.preferences`  | Persistent settings            |

### Integration Modules

| Module                          | Purpose                              |
| ------------------------------- | ------------------------------------ |
| `silkcircuit.integrations`      | The registry, loading and detection  |
| `silkcircuit.integrations.*`    | Individual plugins                   |
| `silkcircuit.contrib.astronvim` | Statusline colors for AstroUI        |
| `lualine.themes.silkcircuit`    | The lualine theme, loaded by lualine |

## Files Reference

### Core Files

```
lua/silkcircuit/
├── init.lua           # Entry point
├── config.lua         # Configuration
├── theme.lua          # Highlight definitions
├── variants.lua       # Every variant's colors
├── palette.lua        # Semantic color roles
├── util.lua           # Applying highlights
├── utils/colors.lua   # Color math
├── glow.lua           # Glow mode
├── commands.lua       # Vim commands
├── health.lua         # Health checks
├── preferences.lua    # Persistence
├── integrations/      # Plugin integrations
├── contrib/           # AstroNvim helpers
└── extra/             # Generator for the themes in extras/
```

### User Files

| File                                               | Purpose                     |
| -------------------------------------------------- | --------------------------- |
| `~/.local/share/nvim/silkcircuit_preferences.json` | Saved variant and glow mode |
