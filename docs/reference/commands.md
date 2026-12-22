# Commands

All available SilkCircuit commands. They are defined when the colorscheme loads.

## Theme Commands

### :SilkCircuit

Switch theme variant. With no argument, print the current variant and the ones you can pick.

```vim
:SilkCircuit [{variant}]
```

**Arguments:**

| Variant   | Description               |
| --------- | ------------------------- |
| `neon`    | Signature (default)       |
| `vibrant` | Fully saturated accents   |
| `soft`    | Pastel accents            |
| `glow`    | Ultra-dark with pure neon |
| `dawn`    | Light theme               |

**Examples:**

```vim
:SilkCircuit neon
:SilkCircuit dawn
```

Your choice is saved for future sessions. A `variant` passed to `setup()` wins over it on the next start.

---

### :SilkCircuitGlow

Control glow mode. With no argument, toggle it.

```vim
:SilkCircuitGlow [on|off|toggle]
```

Glow mode brightens functions, keywords, strings, types, brackets and float borders on top of the current variant, and the setting is saved. On Dawn, where brighter text would fade into the page, it keeps the variant's own colors.

---

### :SilkCircuitContrast

Validate WCAG contrast compliance.

```vim
:SilkCircuitContrast
```

Measures the theme's text colors against the current variant's background and reports anything below the WCAG AA ratio of 4.5:1:

```
√ All 19 text colors in 'neon' meet WCAG AA
```

---

### :SilkCircuitIntegrations

Show the state of all 39 integrations.

```vim
:SilkCircuitIntegrations
```

Lists the integrations whose plugin it can see, the ones themed without their plugin installed, and any you switched off in `setup()`. With lualine installed and `noice` switched off, it starts like this:

```
SilkCircuit integrations
  detected: treesitter, native_lsp, markdown, lualine
  themed anyway (not installed): aerial, alpha, avante, ...
  disabled: noice
```

---

## Health Check

### :checkhealth silkcircuit

Run comprehensive diagnostics.

```vim
:checkhealth silkcircuit
```

Verifies:

- Neovim version compatibility
- That `termguicolors` is on
- Theme loading status
- Plugin integrations
- WCAG contrast compliance

---

## Lua API

### Get Current Variant

```lua
local variant = require("silkcircuit.variants").get_current_variant()
print(variant)  -- "neon"
```

### Get Colors

```lua
-- The active variant
local colors = require("silkcircuit").get_colors()

-- A specific one
local neon = require("silkcircuit.variants").get_colors("neon")
print(neon.purple)  -- "#e135ff"
```

### Switch Variant Programmatically

```lua
vim.cmd.SilkCircuit("dawn")
```

This saves the choice like the command does. Avoid calling `setup({ variant = "dawn" })` for it, because that resets every other option to its default.

### Check If Theme Is Loaded

```lua
if vim.g.colors_name == "silkcircuit" then
  -- Theme is active
end
```

---

## Keymaps

SilkCircuit doesn't set any keymaps by default. Add your own:

```lua
-- Quick variant switching
vim.keymap.set("n", "<leader>tn", ":SilkCircuit neon<CR>", { desc = "Neon variant" })
vim.keymap.set("n", "<leader>td", ":SilkCircuit dawn<CR>", { desc = "Dawn variant" })
vim.keymap.set("n", "<leader>tg", ":SilkCircuitGlow<CR>", { desc = "Toggle glow" })

-- Cycle variants, starting from whichever one is active
local variants = { "neon", "vibrant", "soft", "glow", "dawn" }

vim.keymap.set("n", "<leader>tc", function()
  local current = require("silkcircuit.variants").get_current_variant()
  local index = vim.fn.index(variants, current) + 1
  vim.cmd.SilkCircuit(variants[index % #variants + 1])
end, { desc = "Cycle variants" })
```

---

## Autocmds

Neovim fires `ColorScheme` whenever SilkCircuit loads, including after a variant switch:

```lua
vim.api.nvim_create_autocmd("ColorScheme", {
  pattern = "silkcircuit",
  callback = function()
    -- Theme just loaded
    print("SilkCircuit activated!")
  end,
})
```

To override highlight groups, use [`on_highlights`](/guide/configuration#custom-highlights) instead.
