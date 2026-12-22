local M = {}

function M.highlights(colors, _)
  return {
    -- Version 3. IblWhitespace is left out so that it follows Whitespace.
    IblIndent = { fg = colors.divider },
    IblScope = { fg = colors.purple_muted },

    -- Version 2 (for backwards compatibility)
    IndentBlanklineChar = { fg = colors.divider },
    IndentBlanklineContextChar = { fg = colors.gray_dark },
    IndentBlanklineContextStart = { sp = colors.gray_dark, underline = true },
    IndentBlanklineSpaceChar = { fg = colors.divider },
    IndentBlanklineSpaceCharBlankline = { fg = colors.divider },

    -- Rainbow indent
    IblIndent1 = { fg = colors.red },
    IblIndent2 = { fg = colors.yellow },
    IblIndent3 = { fg = colors.green },
    IblIndent4 = { fg = colors.cyan },
    IblIndent5 = { fg = colors.blue },
    IblIndent6 = { fg = colors.purple },

    IblIndentScope1 = { fg = colors.red },
    IblIndentScope2 = { fg = colors.yellow },
    IblIndentScope3 = { fg = colors.green },
    IblIndentScope4 = { fg = colors.cyan },
    IblIndentScope5 = { fg = colors.blue },
    IblIndentScope6 = { fg = colors.purple },
  }
end

return M
