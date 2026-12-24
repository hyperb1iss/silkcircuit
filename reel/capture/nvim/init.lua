-- The Neovim on camera. Plugins sit in a pack directory the runner fills from
-- copies, so nothing here installs or updates anything.

vim.g.mapleader = " "
local o = vim.opt
o.number = true
o.relativenumber = false
o.numberwidth = 4
o.cursorline = true
o.termguicolors = true
o.signcolumn = "yes"
o.laststatus = 3
o.cmdheight = 0
o.showmode = false
o.showcmd = false
o.ruler = false
o.wrap = false
o.swapfile = false
o.shadafile = "NONE"
o.updatetime = 100
o.scrolloff = 4
o.fillchars = { eob = " ", vert = "│", fold = " " }
o.shortmess:append("IcCsS")
o.guicursor = "n-v-c:block,i-ci-ve:ver25"
o.pumheight = 10

require("silkcircuit").setup({ variant = vim.env.REEL_VARIANT })
vim.cmd.colorscheme("silkcircuit")

vim.api.nvim_create_autocmd("FileType", {
  callback = function(ev)
    pcall(vim.treesitter.start, ev.buf)
  end,
})

require("nvim-web-devicons").setup({})

-- Mode and location sit straight on the plain middle section. Lualine drops the
-- arrow between two sections of one color, and some variants give the inner pair
-- the same one, which would shift the line from variant to variant.
require("lualine").setup({
  options = { theme = "silkcircuit", globalstatus = true, disabled_filetypes = {} },
  sections = {
    lualine_a = { "mode" },
    lualine_b = {},
    lualine_c = { "branch", { "filename", path = 1 } },
    lualine_x = { "diff", "diagnostics", "lsp_status", "filetype" },
    lualine_y = {},
    lualine_z = { "progress", "location" },
  },
})

require("gitsigns").setup({
  signs = {
    add = { text = "▎" },
    change = { text = "▎" },
    delete = { text = "▁" },
  },
  signs_staged_enable = false,
  attach_to_untracked = true,
})

require("snacks").setup({
  indent = {
    enabled = true,
    animate = { enabled = false },
    indent = { char = "│" },
    scope = { char = "│" },
  },
})

vim.diagnostic.config({
  virtual_text = {
    prefix = "●",
    spacing = 3,
    format = function(diagnostic)
      return diagnostic.message:match("^[^\n]+")
    end,
  },
  underline = true,
  severity_sort = true,
  update_in_insert = false,
  signs = {
    text = {
      [vim.diagnostic.severity.ERROR] = "",
      [vim.diagnostic.severity.WARN] = "",
      [vim.diagnostic.severity.INFO] = "",
      [vim.diagnostic.severity.HINT] = "",
    },
  },
})

require("blink.cmp").setup({
  keymap = { preset = "enter", ["<Tab>"] = { "select_next", "fallback" } },
  sources = { default = { "lsp" } },
  fuzzy = { implementation = "prefer_rust", sorts = { "score", "sort_text", "label" } },
  cmdline = { enabled = false },
  appearance = { nerd_font_variant = "mono" },
  signature = { enabled = false },
  completion = {
    trigger = { show_on_keyword = false, show_on_accept_on_trigger_character = false },
    list = { selection = { preselect = true, auto_insert = false } },
    documentation = {
      auto_show = true,
      auto_show_delay_ms = 80,
      window = { border = "rounded", min_width = 30, max_width = 46 },
    },
    menu = {
      border = "rounded",
      draw = {
        columns = {
          { "kind_icon", "label", gap = 1 },
          { "label_description" },
        },
      },
    },
    ghost_text = { enabled = false },
  },
})

require("neo-tree").setup({
  close_if_last_window = false,
  enable_diagnostics = true,
  enable_git_status = true,
  hide_root_node = true,
  retain_hidden_root_indent = false,
  popup_border_style = "rounded",
  window = { width = 34 },
  filesystem = {
    filtered_items = { visible = false, hide_dotfiles = false, never_show = { ".git", "target" } },
    follow_current_file = { enabled = true },
  },
})

require("telescope").setup({
  defaults = {
    mappings = { i = { ["<Esc>"] = "close" } },
    prompt_prefix = "  ",
    selection_caret = " ",
    sorting_strategy = "ascending",
    layout_strategy = "horizontal",
    layout_config = {
      horizontal = { prompt_position = "top", preview_width = 0.56 },
      width = 0.92,
      height = 0.88,
    },
  },
})

vim.lsp.config("rust_analyzer", {
  cmd = { "rust-analyzer" },
  filetypes = { "rust" },
  root_markers = { "Cargo.toml" },
  settings = {
    ["rust-analyzer"] = {
      checkOnSave = true,
      cachePriming = { enable = true },
      inlayHints = { enable = false },
    },
  },
})
vim.lsp.enable("rust_analyzer")

local map = vim.keymap.set
map({ "n", "i" }, "<C-s>", "<Esc><cmd>silent! write<cr>")
map("n", "<leader>e", "<cmd>Neotree focus reveal<cr>")
map("n", "<leader>f", function()
  require("telescope.builtin").find_files({
    find_command = { "rg", "--files", "--sort", "path" },
  })
end)
