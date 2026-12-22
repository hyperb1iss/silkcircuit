# Highlight Groups

The groups people look up and override most. [`tests/snapshots/neon.txt`](https://github.com/hyperb1iss/silkcircuit/blob/main/tests/snapshots/neon.txt) lists every group the theme defines.

## Syntax Highlights

### Core Groups

| Group        | Color      | Style  | Description            |
| ------------ | ---------- | ------ | ---------------------- |
| `Keyword`    | Purple     | Bold   | Control flow, keywords |
| `Function`   | Cyan       | None   | Function names         |
| `String`     | Pink Soft  | Italic | String literals        |
| `Number`     | Coral      | None   | Numeric values         |
| `Boolean`    | Pink       | None   | true/false             |
| `Type`       | Yellow     | None   | Type names             |
| `Comment`    | Comment    | Italic | Comments               |
| `Operator`   | Fg Dark    | None   | Operators              |
| `Identifier` | Foreground | None   | Variables              |

### Extended Syntax

| Group                    | Color       | Description          |
| ------------------------ | ----------- | -------------------- |
| `@keyword`               | Purple      | Treesitter keywords  |
| `@function`              | Cyan        | Treesitter functions |
| `@function.call`         | Cyan        | Function calls       |
| `@function.method`       | Cyan        | Method names         |
| `@variable`              | Foreground  | Variables            |
| `@variable.parameter`    | Foreground  | Function parameters  |
| `@variable.member`       | Cyan Bright | Fields               |
| `@property`              | Cyan Bright | Properties           |
| `@constant`              | Coral       | Constants            |
| `@string`                | Pink Soft   | Strings              |
| `@number`                | Coral       | Numbers              |
| `@boolean`               | Pink        | Booleans             |
| `@type`                  | Yellow      | Types                |
| `@module`                | Purple      | Modules, namespaces  |
| `@tag`                   | Pink        | HTML/XML tags        |
| `@attribute`             | Purple      | Attributes           |
| `@punctuation.bracket`   | Foreground  | Brackets             |
| `@punctuation.delimiter` | Fg Dark     | Commas, semicolons   |
| `@comment`               | Comment     | Comments             |

The older capture names (`@method`, `@parameter`, `@field`, `@namespace`) are set to match.

## Editor Highlights

### General

| Group          | Description         |
| -------------- | ------------------- |
| `Normal`       | Default text        |
| `NormalFloat`  | Floating windows    |
| `NormalNC`     | Non-current windows |
| `Visual`       | Visual selection    |
| `Search`       | Search matches      |
| `IncSearch`    | Incremental search  |
| `CursorLine`   | Current line        |
| `CursorColumn` | Current column      |
| `LineNr`       | Line numbers        |
| `CursorLineNr` | Current line number |
| `SignColumn`   | Sign column         |
| `StatusLine`   | Statusline          |
| `TabLine`      | Tab bar             |
| `TabLineSel`   | Active tab          |

### Popups & Windows

| Group          | Description            |
| -------------- | ---------------------- |
| `Pmenu`        | Popup menu             |
| `PmenuSel`     | Selected popup item    |
| `PmenuSbar`    | Scrollbar              |
| `PmenuThumb`   | Scrollbar thumb        |
| `FloatBorder`  | Floating window border |
| `WinSeparator` | Window separators      |

### Diff

These set only a background, so the syntax colors show through. [Diff Colors](/reference/colors#diff-colors) has the values.

| Group        | Color | Description   |
| ------------ | ----- | ------------- |
| `DiffAdd`    | Green | Added lines   |
| `DiffChange` | Blue  | Changed lines |
| `DiffDelete` | Red   | Deleted lines |
| `DiffText`   | Pink  | Changed text  |

### Diagnostics

| Group                      | Color            | Description       |
| -------------------------- | ---------------- | ----------------- |
| `DiagnosticError`          | Red              | Errors            |
| `DiagnosticWarn`           | Yellow           | Warnings          |
| `DiagnosticInfo`           | Blue             | Info              |
| `DiagnosticHint`           | Cyan             | Hints             |
| `DiagnosticUnderlineError` | Red undercurl    | Error underline   |
| `DiagnosticUnderlineWarn`  | Yellow undercurl | Warning underline |
| `DiagnosticUnderlineInfo`  | Blue undercurl   | Info underline    |
| `DiagnosticUnderlineHint`  | Cyan undercurl   | Hint underline    |

## Git Highlights

| Group            | Color | Description   |
| ---------------- | ----- | ------------- |
| `GitSignsAdd`    | Green | Added lines   |
| `GitSignsChange` | Blue  | Changed lines |
| `GitSignsDelete` | Red   | Deleted lines |
| `diffAdded`      | Green | Diff added    |
| `diffChanged`    | Blue  | Diff changed  |
| `diffRemoved`    | Red   | Diff removed  |

## LSP Highlights

| Group                         | Description      |
| ----------------------------- | ---------------- |
| `LspReferenceRead`            | Read references  |
| `LspReferenceWrite`           | Write references |
| `LspReferenceText`            | Text references  |
| `LspSignatureActiveParameter` | Active parameter |
| `LspCodeLens`                 | Code lens        |

## Plugin Highlights

### Telescope

| Group                    | Description        |
| ------------------------ | ------------------ |
| `TelescopeBorder`        | Border             |
| `TelescopePromptBorder`  | Prompt border      |
| `TelescopeResultsBorder` | Results border     |
| `TelescopePreviewBorder` | Preview border     |
| `TelescopeSelection`     | Selected item      |
| `TelescopeMatching`      | Matched characters |

### Neo-tree

| Group                  | Description     |
| ---------------------- | --------------- |
| `NeoTreeNormal`        | Normal text     |
| `NeoTreeDirectoryIcon` | Directory icons |
| `NeoTreeDirectoryName` | Directory names |
| `NeoTreeFileName`      | File names      |
| `NeoTreeGitAdded`      | Git added       |
| `NeoTreeGitModified`   | Git modified    |
| `NeoTreeGitDeleted`    | Git deleted     |

### nvim-cmp

| Group                   | Description   |
| ----------------------- | ------------- |
| `CmpItemAbbrMatch`      | Matched text  |
| `CmpItemAbbrMatchFuzzy` | Fuzzy matches |
| `CmpItemKindFunction`   | Function kind |
| `CmpItemKindMethod`     | Method kind   |
| `CmpItemKindVariable`   | Variable kind |
| `CmpItemKindKeyword`    | Keyword kind  |

## Customizing Highlights

### Override Specific Groups

```lua
require("silkcircuit").setup({
  on_highlights = function(hl, colors)
    hl.Function = { fg = colors.cyan, bold = true, italic = true }
    hl.Comment = { fg = colors.comment, italic = true }
  end,
})
```

The callback runs after every integration, so Tree-sitter (`@…`), diagnostic, LSP and plugin groups [can be overridden the same way](/guide/configuration#custom-highlights).

### Add New Groups

```lua
require("silkcircuit").setup({
  on_highlights = function(hl, colors)
    hl.MyCustomGroup = { fg = "#ff00ff", bg = "#000000" }
  end,
})
```

### Query Current Highlights

```vim
:hi Function
:hi Comment
```

### View All Highlights

```vim
:so $VIMRUNTIME/syntax/hitest.vim
```
