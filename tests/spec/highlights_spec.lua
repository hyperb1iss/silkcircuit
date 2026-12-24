-- Load each variant with every integration on and check what actually landed
-- in the highlight table. The capture record collects every rejected colour,
-- where a real load would raise on the first one.

local H = require("helpers")
local describe, it = H.describe, H.it

-- Groups an editing session is visibly wrong without. Each must be set by the
-- theme and carry real attributes.
local REQUIRED_GROUPS = {
  "Normal",
  "NormalFloat",
  "FloatBorder",
  "Visual",
  "Pmenu",
  "PmenuSel",
  "CursorLine",
  "LineNr",
  "StatusLine",
  "DiffAdd",
  "DiffDelete",
  "DiffChange",
  "DiffText",
  "DiagnosticError",
  "DiagnosticWarn",
  "DiagnosticInfo",
  "DiagnosticHint",
  "@keyword",
  "@keyword.conditional",
  "@string",
  "@function",
  "@variable",
  "@comment",
  "LspReferenceText",
  "LspReferenceTarget",
  "PmenuMatch",
  "TelescopeSelection",
  "NeoTreeNormal",
  "GitSignsAdd",
  "NoiceCursor",
  "FlashLabel",
  "HarpoonWindow",
  "NeogitBranch",
  "BlinkCmpMenu",
  "FzfLuaNormal",
  "OilDir",
  "TroubleNormal",
  "LazyNormal",
  "GrugFarHelpHeader",
  "TreesitterContext",
  "FidgetTitle",
  "NeotestPassed",
  "DropBarMenuNormalFloat",
  "SnacksPickerDir",
  "WhichKeyNormal",
}

describe("highlights", function()
  for _, variant in ipairs(H.variants) do
    it(variant .. " applies every highlight without an API error", function()
      local record = H.load_full(variant)
      local reported = {}
      for _, failure in ipairs(record.errors) do
        reported[#reported + 1] = failure.group .. ": " .. failure.message
      end
      H.empty(reported, variant .. ": nvim_set_hl refused these groups, so they are never defined")
    end)

    it(variant .. " passes only 6-digit hex colours to nvim_set_hl", function()
      local record = H.load_full(variant)
      local reported = {}
      for _, entry in ipairs(record.invalid) do
        reported[#reported + 1] = string.format("%s.%s = %s", entry.group, entry.key, entry.value)
      end
      H.empty(reported, variant .. ": colour values Neovim cannot parse")
    end)

    it(variant .. " defines the groups editors depend on", function()
      local record = H.load_full(variant)
      local missing = {}
      local rejected = {}
      for _, failure in ipairs(record.errors) do
        rejected[failure.group] = failure.message
      end

      for _, group in ipairs(REQUIRED_GROUPS) do
        if rejected[group] then
          missing[#missing + 1] = group .. " (rejected by nvim_set_hl: " .. rejected[group] .. ")"
        elseif record.opts[group] == nil then
          missing[#missing + 1] = group .. " (no integration defines it)"
        elseif not H.has_attributes(H.get_hl(group)) then
          missing[#missing + 1] = group .. " (set, but resolves to nothing)"
        end
      end
      H.empty(missing, variant .. ": required highlight groups missing or empty")
    end)

    it(variant .. " gives @keyword.conditional a foreground", function()
      H.load_full(variant)
      local hl = H.get_hl("@keyword.conditional") or {}
      H.ok(
        hl.fg ~= nil or hl.link ~= nil,
        variant
          .. ": @keyword.conditional has no fg, so conditionals render unstyled. Got "
          .. vim.inspect(hl)
      )
    end)

    it(variant .. " puts the completion menu on the float surface", function()
      H.load_full(variant)
      local float = H.get_hl("NormalFloat").bg
      for _, group in ipairs({ "Pmenu", "PmenuKind", "PmenuExtra", "PmenuMatch" }) do
        H.eq(H.get_hl(group).bg, float, variant .. ": " .. group .. " sits on another surface")
      end
    end)

    it(variant .. " draws every plugin's indent guides in the divider color", function()
      H.load_full(variant)
      local colors = require("silkcircuit.variants").get_colors(variant)
      for _, group in ipairs({
        "IblIndent",
        "IndentBlanklineChar",
        "NeotestIndent",
        "NvimTreeIndentMarker",
        "SnacksIndent",
        "TroubleIndent",
      }) do
        H.eq(H.hex(H.get_hl(group).fg), colors.divider, variant .. ": " .. group)
      end
      for _, group in ipairs({ "IblScope", "MiniIndentscopeSymbol", "SnacksIndentScope" }) do
        H.eq(H.hex(H.get_hl(group).fg), colors.purple_muted, variant .. ": " .. group)
      end
    end)

    -- Lualine drops the arrow between two sections that share a background,
    -- and the whole line shifts a cell.
    it(variant .. " gives neighbouring lualine sections different colors", function()
      H.load(variant)
      local contrast = require("silkcircuit.utils.colors").get_contrast_ratio
      local theme = require("lualine.themes.silkcircuit")
      for _, mode in ipairs({ "normal", "insert", "visual", "replace", "command", "terminal" }) do
        local sections = theme[mode]
        for _, pair in ipairs({ { "a", "b" }, { "b", "c" }, { "x", "y" }, { "y", "z" } }) do
          local left, right = sections[pair[1]].bg, sections[pair[2]].bg
          H.ok(
            left:lower() ~= right:lower(),
            string.format(
              "%s %s: sections %s and %s are both %s",
              variant,
              mode,
              pair[1],
              pair[2],
              left
            )
          )
        end
        for name, section in pairs(sections) do
          local ratio = contrast(section.fg, section.bg)
          H.ok(
            ratio >= 4.5,
            string.format("%s %s: section %s reads at %.2f:1", variant, mode, name, ratio)
          )
        end
      end
    end)

    it(variant .. " keeps NoiceCursor's blend", function()
      H.load_full(variant)
      local hl = H.get_hl("NoiceCursor") or {}
      H.eq(
        hl.blend,
        100,
        variant .. ": blend was dropped on the way to nvim_set_hl. Got " .. vim.inspect(hl)
      )
    end)
  end
end)
