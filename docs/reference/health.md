# Health Check

Diagnostics and troubleshooting for SilkCircuit.

## Running Health Check

```vim
:checkhealth silkcircuit
```

This command verifies your SilkCircuit installation and configuration.

## Check Categories

The report is grouped into six sections. A full transcript is at the [bottom of this page](#health-check-output-example).

### SilkCircuit

Reports the running Neovim version (0.10.0 or later is required), whether `termguicolors` is on, and whether SilkCircuit is the active colorscheme. A missing `termguicolors` is an error, since every highlight the theme sets is a 24-bit color.

If true colors aren't working:

1. Add `vim.opt.termguicolors = true` to your config
2. Verify your terminal supports true colors
3. Check the `$COLORTERM` environment variable

### Configuration

Echoes the four settings that change what gets painted: the active variant, `transparent`, `terminal_colors`, and `dim_inactive`.

### Plugin integrations

Reports how many integrations the theme ships, how many it can see installed, and which ones those are. It looks at loaded modules, lazy.nvim's plugin list and your runtime path. `treesitter`, `native_lsp` and `markdown` are part of Neovim, so they always count. Detection is for this report only and never gates loading, so an integration you have not installed still has its highlights defined. Any integration you switched off in `setup()` is listed as a warning.

### User preferences

Shows the saved variant and glow setting from `silkcircuit_preferences.json` in `stdpath("data")`, usually `~/.local/share/nvim/`, and says so plainly when nothing is saved.

### WCAG contrast

Measures the active variant's distinct text colors against that variant's own background and reports how many clear WCAG AA at 4.5:1. Anything short of the ratio is listed individually as a warning or an error.

### Commands

Lists the commands, as a reminder of what is available.

## Common Issues

### Theme Not Loading

**Symptoms:**

- Colors look wrong
- Default Neovim colors showing

**Solutions:**

1. Verify installation:

```vim
:Lazy
" Check SilkCircuit is installed
```

2. Load colorscheme:

```lua
vim.cmd.colorscheme("silkcircuit")
```

3. Check for errors:

```vim
:messages
```

### Wrong Colors

**Symptoms:**

- Colors appear washed out
- Colors don't match screenshots

**Solutions:**

1. Enable true colors:

```lua
vim.opt.termguicolors = true
```

2. Check terminal settings:

```bash
echo $COLORTERM
# Should show "truecolor" or "24bit"
```

3. Try a different terminal emulator

### Slow Loading

**Symptoms:**

- Visible delay on startup that goes away when the colorscheme is disabled

**Solutions:**

1. Measure it. Set `vim.g.silkcircuit_debug = true` and restart; the theme prints its own load time, normally around 10ms or less.
2. If it prints more than once at startup, something is loading the colorscheme again. Check your config for a second `:colorscheme` call.
3. Open an issue with the measured time and your plugin list.

### Plugin Not Themed

**Symptoms:**

- Specific plugin uses wrong colors
- Plugin highlights don't match

**Solutions:**

1. Check if plugin is supported:

```vim
:SilkCircuitIntegrations
```

2. If it is listed as `disabled`, its key is `false` in your `setup()` call. Load order doesn't matter: the highlights are defined whether or not the plugin has loaded.

3. Report missing integrations on GitHub

### Contrast Issues

**Symptoms:**

- Text hard to read
- Health check shows contrast warnings

**Solutions:**

1. Try a different variant:

```vim
" Maximum contrast
:SilkCircuit glow
" Gentler contrast
:SilkCircuit soft
```

2. Override specific highlights:

```lua
require("silkcircuit").setup({
  on_highlights = function(hl, colors)
    hl.LineNr = { fg = colors.fg_dark }  -- Brighter line numbers
  end,
})
```

## Debug Mode

Report how long each load took. Set this before the colorscheme loads:

```lua
vim.g.silkcircuit_debug = true
```

Read the timings back:

```vim
:messages
```

## Getting Help

1. Run `:checkhealth silkcircuit`
2. Check the [GitHub Issues](https://github.com/hyperb1iss/silkcircuit/issues)
3. Include health check output in bug reports

## Health Check Output Example

Neovim 0.12 with cmp, gitsigns, lualine and telescope installed. Older versions lay the report out a little differently.

```
silkcircuit:                                                                ✅

SilkCircuit ~
- ✅ OK Neovim 0.12.6
- ✅ OK termguicolors is enabled
- ✅ OK SilkCircuit is the active colorscheme

Configuration ~
- ✅ OK Variant: neon
- ✅ OK Transparent: false
- ✅ OK Terminal colors: true
- ✅ OK Dim inactive: false

Plugin integrations ~
- ✅ OK 39 integrations available, 7 plugins detected
- ✅ OK Detected: cmp, gitsigns, lualine, markdown, native_lsp, telescope, treesitter

User preferences ~
- ✅ OK No saved preferences, using the configured values

WCAG contrast ~
- ✅ OK Checked 19 distinct text colors against the 'neon' background (#12101a)
- ✅ OK All 19 meet WCAG AA (4.5:1)

Commands ~
- ✅ OK :SilkCircuit [neon|vibrant|soft|glow|dawn] - switch variant
- ✅ OK :SilkCircuitGlow [on|off|toggle] - control glow mode
- ✅ OK :SilkCircuitContrast - check WCAG contrast
- ✅ OK :SilkCircuitIntegrations - show integration status
- ✅ OK :help |silkcircuit| - documentation
```
