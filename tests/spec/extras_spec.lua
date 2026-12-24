-- The extras generator is the only thing standing between the palette and
-- every non-Neovim target, and nothing else in the suite exercises it. A
-- build into a throwaway root proves the engine renders every registered
-- target for every variant without raising.

local H = require("helpers")
local describe, it = H.describe, H.it

local function build_into_tempdir()
  local root = vim.fn.tempname()
  vim.fn.mkdir(root, "p")
  local extra = require("silkcircuit.extra")
  local written = extra.build({ root = root })
  return root, extra, written
end

describe("extras generator", function()
  it("renders every registered target for every variant", function()
    H.reset_modules()
    local root, extra, written
    H.quiet(function()
      root, extra, written = build_into_tempdir()
    end)

    local expected = 0
    for _, name in ipairs(extra.names()) do
      expected = expected + (extra.targets[name].is_full and 1 or #extra.variants)
    end
    H.at_least(#written, expected, "fewer files written than the registry promises")

    local missing = {}
    for _, relative in ipairs(written) do
      local path = root .. "/" .. relative
      if vim.fn.filereadable(path) == 0 or vim.fn.getfsize(path) == 0 then
        missing[#missing + 1] = relative
      end
    end
    H.empty(missing, "written files that are unreadable or empty")

    vim.fn.delete(root, "rf")
  end)

  it("expands every template reference to a palette value", function()
    H.reset_modules()
    local root, written
    H.quiet(function()
      root, _, written = build_into_tempdir()
    end)

    local leaks = {}
    for _, relative in ipairs(written) do
      for _, line in ipairs(H.read_lines(root .. "/" .. relative)) do
        if
          line:find("${", 1, true)
          and not relative:match("starship")
          and not relative:match("fzf")
          and not relative:match("claude")
        then
          leaks[#leaks + 1] = relative .. ": " .. line
          break
        end
      end
    end
    H.empty(leaks, "generated files still carrying a ${...} reference")

    vim.fn.delete(root, "rf")
  end)

  it("paints VS Code control flow like every other keyword", function()
    for _, variant in ipairs(H.variants) do
      local colors = require("silkcircuit.extra").colors(variant)
      local theme = vim.json.decode(require("silkcircuit.extra.vscode").generate(colors))
      -- The @ of a Sass @include and the # of a C #include go with their word.
      for _, name in ipairs({
        "keyword.control.flow",
        "punctuation.definition.keyword.scss",
        "punctuation.definition.directive.c",
      }) do
        -- The longest scope that starts the token's own wins, as in TextMate.
        local longest, painted = "", nil
        for _, token in ipairs(theme.tokenColors) do
          local scopes = type(token.scope) == "table" and token.scope or { token.scope }
          for _, scope in ipairs(scopes) do
            H.ok(not scope:find(" keyword.control", 1, true), scope .. " has a color of its own")
            if vim.startswith(name .. ".", scope .. ".") and #scope > #longest then
              longest, painted = scope, token.settings.foreground
            end
          end
        end
        H.eq(painted, colors.keyword, variant .. ": " .. name .. " is not the keyword color")
      end
    end
  end)

  -- Every character a line of 24-bit escapes prints, as { text, fg, bg }.
  local function painted(line)
    local cells, fg, bg = {}, nil, nil
    line = line:gsub("\27%]8;;.-\27\\", "")
    for sgr, text in ("\27[m" .. line):gmatch("\27%[([%d;]*)m([^\27]*)") do
      if sgr == "" or sgr == "0" then
        fg, bg = nil, nil
      end
      local layer, r, g, b = sgr:match("^([34]8);2;(%d+);(%d+);(%d+)$")
      if layer == "38" then
        fg = string.format("#%02x%02x%02x", r, g, b)
      elseif layer == "48" then
        bg = string.format("#%02x%02x%02x", r, g, b)
      end
      for _, char in ipairs(vim.fn.split(text, "\\zs")) do
        cells[#cells + 1] = { char, fg, bg }
      end
    end
    return cells
  end

  -- The status line is a bash script, so the only proof it works is running
  -- it. A payload shaped like Claude Code's goes in and a single line with
  -- the model, the context reading, and the branch has to come out, on every
  -- variant, with nothing on stderr and a zero exit.
  it("renders the Claude Code status line from a payload", function()
    H.reset_modules()
    local root, extra
    H.quiet(function()
      root, extra = build_into_tempdir()
    end)

    -- H.root rather than getcwd: an earlier spec may leave the cwd somewhere
    -- that is not a repository, and the line readings live in the git segment.
    local repo = H.root
    local rest = vim.json.encode({
      cwd = repo,
      session_name = "spec",
      model = { id = "claude-opus-5", display_name = "Opus" },
      workspace = { current_dir = repo, project_dir = repo },
      output_style = { name = "default" },
      cost = { total_cost_usd = 1.5, total_lines_added = 12, total_lines_removed = 3 },
      rate_limits = { five_hour = { used_percentage = 83.5 } },
      effort = { level = "high" },
      pr = { number = 7, url = "https://example.com/7", review_state = "changes_requested" },
    })

    -- Spliced in as text because vim.json.encode does not promise a key order.
    -- current_usage ahead of used_percentage is the order that once lost the
    -- percentage, and only on the runs that happened to encode it that way.
    local usage = '"current_usage":{"input_tokens":8500,"output_tokens":1200,'
      .. '"cache_creation_input_tokens":5000,"cache_read_input_tokens":48000}'
    local percentage = '"used_percentage":31'
    local payloads = {}
    for order, fields in pairs({
      ["usage first"] = usage .. "," .. percentage,
      ["percentage first"] = percentage .. "," .. usage,
    }) do
      payloads[order] = '{"context_window":{"total_input_tokens":61500,"context_window_size":200000,'
        .. fields
        .. "},"
        .. rest:sub(2)
    end

    local failures = {}
    for _, variant in ipairs(extra.variants) do
      for order, payload in pairs(payloads) do
        local script = root .. "/extras/claude/silkcircuit-" .. variant .. ".sh"
        local stderr = root .. "/claude-" .. variant .. ".stderr"
        local out = vim.fn.system({
          "env",
          "COLUMNS=160",
          "XDG_CACHE_HOME=" .. root,
          "bash",
          "-c",
          'exec bash "$0" 2>"$1"',
          script,
          stderr,
        }, payload)
        local err = table.concat(H.read_lines(stderr), "\n")
        if vim.v.shell_error ~= 0 then
          failures[#failures + 1] = variant
            .. ", "
            .. order
            .. ": exit "
            .. vim.v.shell_error
            .. " "
            .. err
        elseif err ~= "" then
          failures[#failures + 1] = variant .. ", " .. order .. ": stderr " .. err
        elseif out:find("\n", 1, true) then
          failures[#failures + 1] = variant .. ", " .. order .. ": printed more than one line"
        else
          for _, needle in ipairs({ "Opus", "61.5K", "31%", "$1.50", "83%", "+12", "-3", "spec" }) do
            if not out:find(needle, 1, true) then
              failures[#failures + 1] = variant .. ", " .. order .. ": missing " .. needle
            end
          end
          local cells = painted(out)
          if #cells ~= 160 then
            failures[#failures + 1] = variant .. ", " .. order .. ": is " .. #cells .. " cells wide"
          end
          local git = require("silkcircuit.extra").colors(variant)
          local seen = {}
          for _, cell in ipairs(cells) do
            local text, fg, bg = unpack(cell)
            if text:match("%S") and (fg == git.git_add or fg == git.git_delete) then
              seen[#seen + 1] = text
              local ratio = H.contrast(fg, bg)
              if ratio < 4.5 then
                failures[#failures + 1] =
                  string.format("%s, %s: %s reads at %.2f:1", variant, order, text, ratio)
              end
            end
          end
          if not table.concat(seen):match("^%+12%-3.*#7$") then
            failures[#failures + 1] = variant
              .. ", "
              .. order
              .. ": git colors on "
              .. table.concat(seen)
          end
        end
      end
    end
    H.empty(failures, "Claude Code status line renders that went wrong")

    vim.fn.delete(root, "rf")
  end)

  it("keeps the Claude Code status line on the Starship ramp", function()
    H.reset_modules()
    local root, extra
    H.quiet(function()
      root, extra = build_into_tempdir()
    end)

    local prompt = require("silkcircuit.extra.prompt")
    for _, variant in ipairs(extra.variants) do
      local ramp = prompt.colors(extra.colors(variant))
      local path = root .. "/extras/claude/silkcircuit-" .. variant .. ".sh"
      local content = table.concat(H.read_lines(path), "\n")
      H.ok(content:sub(1, 2) == "#!", "Claude Code " .. variant .. " lost its shebang")
      -- Every ramp step the script paints with, plus the two git colours.
      local palette = extra.colors(variant)
      local expected = {
        background = ramp.background,
        warning_surface = ramp.warning_surface,
        warning_text = ramp.warning_text,
        danger_surface = ramp.danger_surface,
        danger_text = ramp.danger_text,
        git_add = palette.git_add,
        git_delete = palette.git_delete,
      }
      for i = 1, 5 do
        expected["segment_" .. i] = ramp["segment_" .. i]
      end
      for i = 1, 4 do
        expected["foreground_" .. i] = ramp["foreground_" .. i]
      end
      for key, hex in pairs(expected) do
        local r, g, b = hex:match("^#(%x%x)(%x%x)(%x%x)$")
        local triplet = string.format("%d;%d;%d", tonumber(r, 16), tonumber(g, 16), tonumber(b, 16))
        H.ok(
          content:find(triplet, 1, true),
          string.format("Claude Code %s does not carry the %s of its ramp", variant, key)
        )
      end
    end

    vim.fn.delete(root, "rf")
  end)

  it("keeps the Claude Code status line pills readable and dark", function()
    H.reset_modules()
    local extra = require("silkcircuit.extra")
    local prompt = require("silkcircuit.extra.prompt")
    local color_utils = require("silkcircuit.utils.colors")
    for _, variant in ipairs(extra.variants) do
      local ramp = prompt.colors(extra.colors(variant))
      for _, alert in ipairs({ "warning", "danger" }) do
        local surface = ramp[alert .. "_surface"]
        local text = ramp[alert .. "_text"]
        local ratio = color_utils.get_contrast_ratio(text, surface)
        H.ok(
          ratio >= 4.5,
          string.format(
            "Claude Code %s %s pill reads at %.2f:1, under WCAG AA",
            variant,
            alert,
            ratio
          )
        )
        H.ok(
          color_utils.is_bright(surface) == color_utils.is_bright(ramp.background),
          string.format(
            "Claude Code %s %s pill left the page's side of the palette",
            variant,
            alert
          )
        )
      end
    end
  end)

  -- Segment four is left out: it sits at a brightness no light text can clear,
  -- so passing there means dark text, which is a change to the design.
  it("keeps the prompt readable on its first three segments", function()
    H.reset_modules()
    local extra = require("silkcircuit.extra")
    local prompt = require("silkcircuit.extra.prompt")
    local color_utils = require("silkcircuit.utils.colors")
    for _, variant in ipairs(extra.variants) do
      local ramp = prompt.colors(extra.colors(variant))
      for text, segment in pairs({
        foreground_root = "segment_1",
        foreground_1 = "segment_1",
        foreground_2 = "segment_2",
        foreground_3 = "segment_3",
      }) do
        local ratio = color_utils.get_contrast_ratio(ramp[text], ramp[segment])
        H.ok(
          ratio >= 4.5,
          string.format("%s prompt %s reads at %.2f:1, under WCAG AA", variant, text, ratio)
        )
      end
    end
  end)

  -- What delta paints behind changed words when a style says `auto`.
  local DELTA_EMPH = {
    dark = { minus = "#901011", plus = "#006000" },
    light = { minus = "#ffc0c0", plus = "#a0efa0" },
  }

  it("keeps delta's changed lines and words readable", function()
    H.reset_modules()
    local extra = require("silkcircuit.extra")
    local color_utils = require("silkcircuit.utils.colors")
    for _, variant in ipairs(extra.variants) do
      local colors = extra.colors(variant)
      local content = require("silkcircuit.extra.git").generate(colors)
      local surfaces = { minus = colors.diff_delete, plus = colors.diff_add }
      for side, surface in pairs(surfaces) do
        local line = content:match("\n\t" .. side .. '%-style = "([^"]+)"')
        H.eq(line, "syntax " .. surface, variant .. " " .. side .. "-style")

        local words = content:match("\n\t" .. side .. '%-emph%-style = "([^"]+)"')
        local text = words:match("^(#%x+) auto")
        H.ok(text, string.format("%s %s-emph-style leaves the text to syntax", variant, side))
        local ratio = color_utils.get_contrast_ratio(text, DELTA_EMPH[colors.meta.appearance][side])
        H.ok(
          ratio >= 4.5,
          string.format("%s %s words read at %.2f:1, under WCAG AA", variant, side, ratio)
        )
      end
    end
  end)

  -- fg_gutter, blue_gray and gray_dark only promise 3:1, which is enough for a
  -- line or a mark. These are read, so they need an ink role.
  local QUIET_TEXT = {
    { "helix", '"ui%.linenr" = { fg = "([%w_]+)"' },
    { "helix", '"diagnostic%.unnecessary" = { fg = "([%w_]+)"' },
    { "git", 'line%-numbers%-zero%-style = "(#%x+)"' },
    { "atuin", 'Muted = "(#%x+)"' },
    { "atuin", 'Guidance = "(#%x+)"' },
    { "k9s", 'killColor: "(#%x+)"' },
    { "k9s", 'completedColor: "(#%x+)"' },
  }

  it("keeps line numbers, times and hints readable", function()
    H.reset_modules()
    local extra = require("silkcircuit.extra")
    local color_utils = require("silkcircuit.utils.colors")
    for _, variant in ipairs(extra.variants) do
      local colors = extra.colors(variant)
      for _, text in ipairs(QUIET_TEXT) do
        local target, pattern = text[1], text[2]
        local content = require("silkcircuit.extra." .. target).generate(colors)
        local value = content:match(pattern)
        H.ok(value, string.format("%s %s has no color at %s", target, variant, pattern))
        local ratio = color_utils.get_contrast_ratio(colors[value] or value, colors.bg)
        H.ok(
          ratio >= 4.5,
          string.format("%s %s: %s reads at %.2f:1", target, variant, pattern, ratio)
        )
      end
    end
  end)

  -- delta takes the text color of a bat theme and drops its background, so a
  -- style that inverts itself there is page color on the page.
  it("keeps every bat text color readable without its background", function()
    H.reset_modules()
    local extra = require("silkcircuit.extra")
    for _, variant in ipairs(extra.variants) do
      local colors = extra.colors(variant)
      local content = require("silkcircuit.extra.bat").generate(colors)
      local measured = 0
      for text in content:gmatch("<key>foreground</key>%s*<string>(#%x+)</string>") do
        measured = measured + 1
        local ratio = H.contrast(text, colors.bg)
        H.ok(ratio >= 4.5, string.format("bat %s: %s reads at %.2f:1", variant, text, ratio))
      end
      H.ok(measured > 20, "bat " .. variant .. ": found " .. measured .. " text colors")
    end
  end)

  it("preserves the Starship powerline design", function()
    H.reset_modules()
    local root, extra
    H.quiet(function()
      root, extra = build_into_tempdir()
    end)

    local symbols = { "", "", "", "", "" }
    for _, variant in ipairs(extra.variants) do
      local path = root .. "/extras/starship/silkcircuit-" .. variant .. ".toml"
      local content = table.concat(H.read_lines(path), "\n")
      for _, symbol in ipairs(symbols) do
        H.ok(
          content:find(symbol, 1, true),
          string.format("Starship %s is missing symbol %s", variant, symbol)
        )
      end

      -- Starship drops a style whose colour it cannot resolve, without a word.
      local styles, palette = content:match("^(.*)%[palettes%.silkcircuit%]\n(.*)$")
      H.ok(palette, "Starship " .. variant .. " has no palette table")
      for name in styles:gmatch("[fb]g:([%w_]+)") do
        H.ok(
          ("\n" .. palette):find("\n" .. name .. " = ", 1, true),
          string.format("Starship %s uses %s, which its palette does not name", variant, name)
        )
      end
    end

    local neon = table.concat(H.read_lines(root .. "/extras/starship/silkcircuit-neon.toml"), "\n")
    for _, color in ipairs({ "#1a1a2e", "#4a1a4a", "#7a2d7a", "#a040a0", "#d060d0", "#ff69b4" }) do
      H.ok(neon:find(color, 1, true), "Starship neon lost gradient color " .. color)
    end

    vim.fn.delete(root, "rf")
  end)
end)
