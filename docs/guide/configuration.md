# Configuration

Every option has a default, and calling `setup()` is optional. Each call starts again from those defaults, so pass everything you want in one table.

## Basic Setup

```lua
require("silkcircuit").setup({
  transparent = false,     -- Enable transparent background
  terminal_colors = true,  -- Configure terminal colors
  dim_inactive = false,    -- Dim inactive windows
  variant = "neon",        -- Leave out to keep the variant saved by :SilkCircuit
})
```

## Configuration Options

### `variant`

Choose your theme variant:

```lua
variant = "neon"     -- The signature palette (default)
variant = "vibrant"  -- Fully saturated accents
variant = "soft"     -- Pastel accents
variant = "glow"     -- Ultra-dark backgrounds
variant = "dawn"     -- Light theme
```

You can also switch variants at runtime:

```vim
:SilkCircuit dawn
```

That choice is saved, but a `variant` set here wins over it on the next start. See [Persistent Preferences](#persistent-preferences).

### `transparent`

Enable transparent backgrounds for terminal transparency:

```lua
transparent = true
```

::: tip
When using transparency, you may want to adjust your terminal's background blur settings for best results.
:::

### `terminal_colors`

Configure Neovim's built-in terminal colors:

```lua
terminal_colors = true  -- Apply theme to :terminal
```

### `dim_inactive`

Dim unfocused windows:

```lua
dim_inactive = true  -- Reduce brightness of inactive splits
```

## Styling Options

Customize syntax highlighting styles:

```lua
require("silkcircuit").setup({
  styles = {
    comments = { italic = true },
    keywords = { bold = true },
    functions = { bold = true, italic = true },
    variables = {},
    strings = { italic = true },
  },
})
```

The keys are `comments`, `keywords`, `functions`, `variables`, `operators`, `booleans`, `strings`, `types` and `constants`. `:h silkcircuit-styles` lists the groups each one touches.

Available style options:

- `italic`: Render in italic
- `bold`: Render in bold
- `underline`: Add underline
- `strikethrough`: Add strikethrough

Any other attribute `nvim_set_hl()` takes works too. Set one to `false` to remove it, so `comments = { italic = false }` turns off the default italics.

## Plugin Integrations

All 39 integrations ship enabled and their highlights load whether or not the plugin is installed, so the only reason to touch this table is to turn one off:

```lua
require("silkcircuit").setup({
  integrations = {
    telescope = false,  -- Skip the Telescope groups
    noice = false,      -- Skip the noice.nvim groups
  },
})
```

[Neovim Plugins](/extras/plugins) and `:h silkcircuit-integrations` list every key.

## Custom Highlights

Override any group, or add your own:

```lua
require("silkcircuit").setup({
  on_highlights = function(highlights, colors)
    -- Use theme colors
    highlights.Function = { fg = colors.cyan, bold = true }
    highlights.Comment = { fg = colors.comment, italic = true }

    -- Or custom colors
    highlights.MyCustomGroup = { fg = "#ff00ff", bg = "#000000" }

    -- Tree-sitter, LSP and plugin groups work too
    highlights["@comment"] = { fg = colors.fg_dark, italic = true }
    highlights.TelescopeBorder = { fg = colors.cyan, bg = colors.bg_highlight }
  end,
})
```

The callback runs last, after every integration has added its groups, and again on every variant switch with that variant's colors.

In files with a Tree-sitter parser, captures such as `@function` and `@comment` decide the color, so override the capture as well as `Function` or `Comment`.

### Available Colors

The `colors` table includes:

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

Diagnostics and Git have their own keys, such as `error`, `warning`, `git_add` and `git_delete`. `:h silkcircuit-customization` lists every key.

## Persistent Preferences

SilkCircuit remembers the variant you pick with `:SilkCircuit dawn` and whether glow mode is on. The saved variant applies only when `setup()` doesn't name one, so leave `variant` out of your config if you want `:SilkCircuit` to stick.

Preferences are stored in `silkcircuit_preferences.json` under `stdpath("data")`, which is `~/.local/share/nvim/` on Linux and macOS. Delete the file to forget them.

## Example Configurations

### Minimal Setup

```lua
require("silkcircuit").setup({})
vim.cmd.colorscheme("silkcircuit")
```

### Light Theme User

```lua
require("silkcircuit").setup({
  variant = "dawn",
  styles = {
    comments = { italic = true },
  },
})
```

### Maximum Effect

```lua
require("silkcircuit").setup({
  variant = "glow",
  transparent = true,
  styles = {
    comments = { italic = true },
    keywords = { bold = true },
    functions = { bold = true, italic = true },
    strings = { italic = true },
  },
})
```
