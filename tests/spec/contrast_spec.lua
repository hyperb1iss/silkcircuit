-- WCAG contrast for the pairs a reader looks at all day.
--
-- The ratios are computed from the formula rather than from
-- lua/silkcircuit/utils/colors.lua, so a bug in the theme's own colour maths
-- cannot make this spec agree with it.
--
-- Two bars, matching what each role actually is:
--
--   ink     4.5:1, body text. Every syntax and diagnostic colour, plus gray,
--           which carries line numbers. Measured against every surface a
--           target paints text on: the page, the float body, the cursorline
--           band, and the selection and diff surfaces that slide in under
--           syntax which is already there. gray reaches a float through
--           Noice, whose NoiceFormatDate, NoiceFormatLevelDebug and
--           NoiceFormatLevelOff carry no background and so composite on
--           NoiceCmdlinePopup.
--   chrome  3:1, non-text UI: borders, the current indent scope, and the
--           accents that only ever fill an ANSI bright slot or a gradient
--           stop. A key earns this tier by having no consumer that renders
--           it as text, which is checked by grep, not assumed.
--
-- divider, which also draws indent guides, is not text at all and takes
-- neither bar. A contrast floor would push a line toward reading as text, so
-- it is gated on being distinct from the three surfaces it most often has to
-- be seen against instead. The other surfaces it can border, bg_dark and
-- bg_statusline, are not covered.
--
-- gray_muted is the one text colour under neither bar. It marks ignored and
-- trace-level output in Snacks, lsd and bat, where being hard to read is the
-- point, and it measures 2.43 to 3.03:1. It is left ungated deliberately
-- rather than by omission.
--
-- The terminal table takes 3:1 on the page for the six chromatic normals.
-- black and white are the poles of the ramp rather than colours, and on dawn
-- ANSI white is the page itself, so gating them would assert nothing.

local H = require("helpers")
local describe, it = H.describe, H.it

local INK_ROLES = {
  "fg",
  "fg_dark",
  "purple",
  "purple_dark",
  "purple_muted",
  "pink",
  "pink_soft",
  "pink_bright",
  "cyan",
  "cyan_bright",
  "green",
  "green_bright",
  "yellow",
  "coral",
  "orange",
  "blue",
  "red",
  "error",
  "warning",
  "info",
  "hint",
  "git_add",
  "git_change",
  "git_delete",
  "fg_light",
  -- carries line numbers, and Noice composites it on a float body
  "gray",
  -- type.builtin in Helix, rainbow delimiters and neotree file sizes in
  -- Neovim, and git_changed in the AstroNvim contrib theme
  "yellow_bright",
  "red_dark",
  "red_error",
  -- markdown headings, Aerial and Alpha titles, and glow.lua's String
  "glow_purple",
  "glow_pink",
  "glow_cyan",
  -- derived in variants.lua, and rendered as syntax like the rest
  "keyword",
  "string",
  "comment",
  "operator",
}

local CHROME_ROLES = {
  "fg_gutter",
  "blue_gray",
  "gray_dark",
  "border",
  "red_bright",
  "blue_bright",
  "cyan_light",
  "green_light",
  "blue_light",
  "yellow_light",
  -- focus rings, active indicators and the hovered button. accent_border also
  -- reaches six VS Code foregrounds, but it is the same value the ink tier
  -- already gates under cyan_bright or purple, so 3:1 here is the floor for
  -- its chrome duty rather than the only bar the colour has to clear.
  "accent_border",
  "accent_hover",
  -- the debugging status bar and merge conflicts in VS Code
  "accent_warm",
}

-- divider is under neither bar. It is the line between two surfaces, so a
-- contrast floor would push it toward reading as text and WCAG has no opinion
-- about a ceiling. It has a band of its own instead: far enough off every
-- surface it separates to be seen at one pixel wide, and short of the 3:1
-- where a line starts competing with the chrome tier.
local DIVIDER_BAND = { low = 1.25, high = 3.0 }
local DIVIDER_NEIGHBOURS = { "bg", "bg_float", "bg_highlight" }

-- What programs print text in. Black and white are left out because one of
-- them is the page, and bright black stays because programs dim text with
-- it, such as the backup files in ls.
local TERMINAL_INKS = {
  "terminal_red",
  "terminal_green",
  "terminal_yellow",
  "terminal_blue",
  "terminal_magenta",
  "terminal_cyan",
  "terminal_bright_black",
  "terminal_bright_red",
  "terminal_bright_green",
  "terminal_bright_yellow",
  "terminal_bright_blue",
  "terminal_bright_magenta",
  "terminal_bright_cyan",
}

local TERMINAL_KEYS = {
  "terminal_black",
  "terminal_red",
  "terminal_green",
  "terminal_yellow",
  "terminal_blue",
  "terminal_magenta",
  "terminal_cyan",
  "terminal_white",
}

-- Surfaces a target paints text on, named for the report.
local INK_SURFACES = {
  "bg",
  "bg_float",
  "bg_highlight",
  "bg_visual",
  "selection_highlight",
  "diff_add",
  "diff_change",
  "diff_delete",
  "diff_text",
}

-- Chrome is drawn on the standing surfaces, not across a selection or a diff.
local CHROME_SURFACES = { "bg", "bg_float", "bg_highlight" }

-- Backgrounds that can be on screen side by side. The ink floor squeezes them
-- all into the same narrow band of lightness, so nothing but this stops two of
-- them from being tuned into the same colour.
local DISTINCT_SURFACES = {
  "bg",
  "bg_float",
  "bg_highlight",
  "bg_visual",
  "diff_add",
  "diff_change",
  "diff_delete",
  "diff_text",
}

-- Groups that are a filled shape rather than something text sits on.
local FILLS = {
  BlinkCmpScrollBarThumb = true,
  DropBarMenuThumb = true,
  FzfLuaScrollFloatFull = true,
  MiniTrailspace = true,
  NoiceScrollbarThumb = true,
  PmenuThumb = true,
  UfoPreviewThumb = true,
}

-- Groups that draw a glyph out of two surfaces, a border or a separator that
-- is meant to melt into one of them, rather than text anyone reads.
local SHAPES = {
  AvanteReversedThirdTitle = true,
  BufferLineIndicatorVisible = true,
  BufferLineOffsetSeparator = true,
  BufferLineSeparator = true,
  BufferLineSeparatorSelected = true,
  BufferLineSeparatorVisible = true,
  NeoTreeTabSeparatorActive = true,
  NeoTreeTabSeparatorInactive = true,
  TelescopeBorder = true,
  TelescopePreviewBorder = true,
  TelescopePromptBorder = true,
  TelescopeResultsBorder = true,
}

local VSCODE_STACKS = {
  { "editor.lineHighlightBackground" },
  { "editor.selectionBackground" },
  { "editor.selectionHighlightBackground" },
  { "editor.wordHighlightBackground" },
  { "editor.wordHighlightStrongBackground" },
  { "editor.findMatchBackground" },
  { "editor.findMatchHighlightBackground" },
  { "diffEditor.insertedLineBackground" },
  { "diffEditor.insertedLineBackground", "diffEditor.insertedTextBackground" },
  { "diffEditor.removedLineBackground" },
  { "diffEditor.removedLineBackground", "diffEditor.removedTextBackground" },
  { "merge.currentHeaderBackground" },
  { "merge.currentContentBackground" },
  { "merge.incomingHeaderBackground" },
  { "merge.incomingContentBackground" },
}

-- "#rrggbbaa" painted over an opaque base. Six digits means opaque.
local function composite(value, base)
  local rgb, alpha = value:match("^(#%x%x%x%x%x%x)(%x?%x?)$")
  if alpha == "" then
    return rgb
  end
  return require("silkcircuit.utils.colors").blend(rgb, base, tonumber(alpha, 16) / 255)
end

local function colors_for(variant)
  H.reset_modules()
  return require("silkcircuit.variants").get_colors(variant)
end

-- Measure `keys` against `surfaces` and report the worst pair per key.
local function check(colors, keys, surfaces, minimum, variant, label)
  for _, key in ipairs(keys) do
    local value = colors[key]
    if H.is_hex6(value) then
      for _, surface in ipairs(surfaces) do
        local ratio = H.contrast(value, colors[surface])
        H.at_least(
          ratio,
          minimum,
          string.format(
            "%s: %s (%s, %s) on %s (%s) is %.2f:1, needs %.1f:1",
            variant,
            key,
            value,
            label,
            surface,
            colors[surface],
            ratio,
            minimum
          )
        )
      end
    end
  end
end

-- The lowest ratio any of `keys` reaches across `surfaces`. The inks come
-- from the same table as the surfaces unless `inks` says otherwise.
local function worst(colors, keys, surfaces, inks)
  local low, low_key, low_surface = math.huge, nil, nil
  for _, key in ipairs(keys) do
    local value = (inks or colors)[key]
    if H.is_hex6(value) then
      for _, surface in ipairs(surfaces) do
        local ratio = H.contrast(value, colors[surface])
        if ratio < low then
          low, low_key, low_surface = ratio, key, surface
        end
      end
    end
  end
  return low, low_key, low_surface
end

describe("contrast", function()
  for _, variant in ipairs(H.variants) do
    it(variant .. " keeps body text readable", function()
      local colors = colors_for(variant)

      local fg = H.contrast(colors.fg, colors.bg)
      local muted = H.contrast(colors.fg_dark, colors.bg)

      H.note(string.format("%s  bg=%s", variant, colors.bg))
      H.note(string.format("  fg       %-9s %5.2f:1", colors.fg, fg))
      H.note(string.format("  fg_dark  %-9s %5.2f:1", colors.fg_dark, muted))
      for _, key in ipairs(TERMINAL_KEYS) do
        local value = colors[key]
        if H.is_hex6(value) then
          H.note(
            string.format(
              "  %-9s %-9s %5.2f:1",
              key:gsub("^terminal_", ""),
              value,
              H.contrast(value, colors.bg)
            )
          )
        end
      end

      H.at_least(fg, 7.0, variant .. ": fg on bg is below WCAG AAA")
      H.at_least(muted, 4.5, variant .. ": fg_dark on bg is below WCAG AA")
    end)

    it(variant .. " keeps every syntax colour at AA on every text surface", function()
      local colors = colors_for(variant)

      local low, key, surface = worst(colors, INK_ROLES, INK_SURFACES)
      H.note(
        string.format(
          "%s  worst ink %s (%s) on %s: %.2f:1",
          variant,
          key,
          colors[key],
          surface,
          low
        )
      )

      check(colors, INK_ROLES, INK_SURFACES, 4.5, variant, "ink")
    end)

    it(variant .. " keeps chrome and accents at 3:1", function()
      local colors = colors_for(variant)

      local low, key, surface = worst(colors, CHROME_ROLES, CHROME_SURFACES)
      H.note(
        string.format(
          "%s  worst chrome %s (%s) on %s: %.2f:1",
          variant,
          key,
          colors[key],
          surface,
          low
        )
      )

      check(colors, CHROME_ROLES, CHROME_SURFACES, 3.0, variant, "chrome")
    end)

    it(variant .. " keeps the selection, diff and standing surfaces apart", function()
      local colors = colors_for(variant)
      local owner, collisions = {}, {}

      for _, surface in ipairs(DISTINCT_SURFACES) do
        local value = colors[surface]
        if owner[value] then
          collisions[#collisions + 1] = surface .. " == " .. owner[value] .. " (" .. value .. ")"
        end
        owner[value] = surface
      end

      H.empty(collisions, variant .. ": two surfaces share a colour, so one hides the other")
    end)

    -- A group that sets a background and no foreground keeps whatever syntax
    -- was already on the line, so the background has to carry all of it. This
    -- reads the applied groups rather than the palette, which also catches an
    -- integration that reaches for an accent where it meant a surface.
    it(variant .. " keeps text readable in every group that sets both colours", function()
      local record = H.load_full(variant)
      local unreadable = {}

      for _, group in ipairs(record.applied) do
        local opts = record.opts[group]
        if H.is_hex6(opts.bg) and H.is_hex6(opts.fg) and not SHAPES[group] then
          local ratio = H.contrast(opts.fg, opts.bg)
          if ratio < 4.5 then
            unreadable[#unreadable + 1] =
              string.format("%s: %s on %s is %.2f:1", group, opts.fg, opts.bg, ratio)
          end
        end
      end

      H.empty(unreadable, variant .. ": groups whose own text is under 4.5:1")
    end)

    it(variant .. " keeps syntax readable under every background-only group", function()
      local record = H.load_full(variant)
      local colors = require("silkcircuit.palette").get_colors()
      local unreadable, measured = {}, 0

      for _, group in ipairs(record.applied) do
        local opts = record.opts[group]
        if H.is_hex6(opts.bg) and not opts.fg and not FILLS[group] then
          measured = measured + 1
          local low, key = worst({ under = opts.bg }, INK_ROLES, { "under" }, colors)
          if low < 4.5 then
            unreadable[#unreadable + 1] =
              string.format("%s (%s): %s is %.2f:1", group, opts.bg, key, low)
          end
        end
      end

      H.note(string.format("%s  measured %d background-only groups", variant, measured))
      H.at_least(
        measured,
        1,
        variant .. ": found no background-only groups, so this checks nothing"
      )
      H.empty(unreadable, variant .. ": syntax drops under 4.5:1 on these backgrounds")
    end)

    -- VS Code draws several of these at once: a changed word sits on a changed
    -- line, which sits on the page. Each entry is one stack, bottom layer
    -- first, and the code on top of it has to clear AA.
    it(variant .. " keeps VS Code syntax readable under every editor highlight", function()
      H.reset_modules()
      local colors = require("silkcircuit.extra").colors(variant)
      local theme = vim.json.decode(require("silkcircuit.extra.vscode").generate(colors))
      local inks = { fg = theme.colors["editor.foreground"] }
      for _, token in ipairs(theme.tokenColors) do
        local value = token.settings.foreground
        if value then
          inks[value] = value
        end
      end

      local unreadable = {}
      for _, stack in ipairs(VSCODE_STACKS) do
        local surface = theme.colors["editor.background"]
        for _, layer in ipairs(stack) do
          local value = theme.colors[layer]
          H.ok(value, variant .. ": VS Code falls back to its own colour for " .. layer)
          surface = composite(value, surface)
        end
        local low, key = worst({ under = surface }, vim.tbl_keys(inks), { "under" }, inks)
        if low < 4.5 then
          unreadable[#unreadable + 1] =
            string.format("%s: %s is %.2f:1", stack[#stack], inks[key], low)
        end
      end
      H.empty(unreadable, variant .. ": VS Code syntax drops under 4.5:1")
    end)

    it(variant .. " keeps the divider visible and quiet on every surface it separates", function()
      local colors = colors_for(variant)
      local strays = {}

      for _, surface in ipairs(DIVIDER_NEIGHBOURS) do
        H.note(
          string.format(
            "  divider %s on %-13s %-9s %5.2f:1",
            colors.divider,
            surface,
            colors[surface],
            H.contrast(colors.divider, colors[surface])
          )
        )
        local ratio = H.contrast(colors.divider, colors[surface])
        if ratio < DIVIDER_BAND.low or ratio >= DIVIDER_BAND.high then
          strays[#strays + 1] = string.format("%s (%s) %.2f:1", surface, colors[surface], ratio)
        end
      end

      H.empty(
        strays,
        variant .. ": divider left its band, so the line is either invisible or too loud"
      )
    end)

    it(variant .. " keeps the terminal colours at AA on the page", function()
      local colors = colors_for(variant)

      check(colors, TERMINAL_INKS, { "bg" }, 4.5, variant, "ansi")
    end)
  end
end)
