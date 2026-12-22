-- Every user command has to survive being run headless, and checkhealth has
-- to come back without an ERROR.

local H = require("helpers")
local describe, it = H.describe, H.it

local function load_theme()
  H.reset()
  H.quiet(function()
    require("silkcircuit").setup({})
    vim.cmd("colorscheme silkcircuit")
  end)
end

-- Running without throwing is not the same as succeeding: the commands report
-- most problems through vim.notify at ERROR level and return normally, so a
-- bad variant or a contrast violation would otherwise pass silently.
local function run(command)
  local ok, err
  local messages = H.quiet(function()
    ok, err = pcall(vim.cmd, command)
  end)
  H.ok(ok, ":" .. command .. " failed: " .. tostring(err))

  local reported = {}
  for _, entry in ipairs(messages) do
    if entry.level and entry.level >= vim.log.levels.ERROR then
      reported[#reported + 1] = entry.message
    end
  end
  H.empty(reported, ":" .. command .. " reported errors")
  return messages
end

describe("commands", function()
  it("registers its user commands", function()
    load_theme()
    local defined = vim.api.nvim_get_commands({})
    local missing = {}
    for _, name in ipairs({
      "SilkCircuit",
      "SilkCircuitGlow",
      "SilkCircuitContrast",
      "SilkCircuitIntegrations",
    }) do
      if not defined[name] then
        missing[#missing + 1] = name
      end
    end
    H.empty(missing, "user commands that were never created")
  end)

  for _, variant in ipairs(H.variants) do
    it(":SilkCircuit " .. variant .. " runs", function()
      load_theme()
      run("SilkCircuit " .. variant)
      H.eq(
        require("silkcircuit.variants").get_current_variant(),
        variant,
        "the command did not switch the active variant"
      )
    end)
  end

  it(":SilkCircuit with no argument reports the current variant", function()
    load_theme()
    run("SilkCircuit")
  end)

  it("commands accept a trailing comment", function()
    load_theme()
    run('SilkCircuit vibrant " louder')
    H.eq(
      require("silkcircuit.variants").get_current_variant(),
      "vibrant",
      "variant after a comment"
    )
  end)

  it("commands can be followed by another command", function()
    load_theme()
    for _, command in ipairs({
      "SilkCircuit",
      "SilkCircuit neon",
      "SilkCircuitGlow on",
      "SilkCircuitGlow off",
      "SilkCircuitContrast",
      "SilkCircuitIntegrations",
    }) do
      vim.g.silkcircuit_chained = nil
      run(command .. " | let g:silkcircuit_chained = 1")
      H.eq(vim.g.silkcircuit_chained, 1, command .. " swallowed the command after it")
    end
  end)

  it("glow mode stays readable in every variant", function()
    local utils = require("silkcircuit.utils.colors")
    local faint = {}
    for _, variant in ipairs(H.variants) do
      H.load_full(variant)
      H.quiet(function()
        require("silkcircuit.glow").enable()
      end)
      local bg = H.hex(H.get_hl("Normal").bg)
      for _, group in ipairs({ "Function", "Keyword", "String", "Type", "@punctuation.bracket" }) do
        local ratio = utils.get_contrast_ratio(H.hex(H.get_hl(group).fg), bg)
        if ratio < 4.5 then
          faint[#faint + 1] = string.format("%s %s is %.2f:1", variant, group, ratio)
        end
      end
      H.quiet(function()
        require("silkcircuit.glow").disable()
      end)
    end
    H.empty(faint, "glow mode drops text under 4.5:1")
  end)

  it(":SilkCircuitGlow toggles on and back off", function()
    load_theme()
    run("SilkCircuitGlow")
    H.ok(require("silkcircuit.glow").is_enabled(), "glow mode did not turn on")
    run("SilkCircuitGlow")
    H.ok(not require("silkcircuit.glow").is_enabled(), "glow mode did not turn off")
  end)

  it(":SilkCircuitContrast runs", function()
    load_theme()
    run("SilkCircuitContrast")
  end)

  it(":SilkCircuitIntegrations runs", function()
    load_theme()
    run("SilkCircuitIntegrations")
  end)

  it("checkhealth silkcircuit reports no errors", function()
    load_theme()

    local lines
    H.quiet(function()
      vim.cmd("silent checkhealth silkcircuit")
      lines = vim.api.nvim_buf_get_lines(0, 0, -1, false)
      vim.cmd("silent! bwipeout!")
    end)

    H.ok(#lines > 0, "checkhealth produced no output")

    local errors = {}
    for _, line in ipairs(lines) do
      if line:match("ERROR") then
        errors[#errors + 1] = line
      end
    end
    H.empty(errors, "checkhealth silkcircuit reported errors")
  end)
end)
