-- install.sh and install.ps1 copy theme files into config directories people
-- have often already linked somewhere else. Both have to make the same call
-- about every one of those layouts, so each case below runs against both.
--
-- Only the copy function is lifted out of each script. Running the installer
-- itself would detect and configure whatever this machine has installed.

local H = require("helpers")
local describe, it = H.describe, H.it

local SOURCE = H.root .. "/extras/btop/silkcircuit-neon.theme"

local SH = [[
SCRIPT_DIR="$1"; SKIPPED=(); INSTALLED=(); FAILED=(); DRY_RUN=false
warn() { :; }; fail() { :; }; diminfo() { :; }
eval "$(awk '/^(git_root_of|safe_copy)\(\) \{/,/^}/' "$SCRIPT_DIR/install.sh")"
safe_copy "$2" "$3" test
printf '%s %s %s' "${#INSTALLED[@]}" "${#SKIPPED[@]}" "${#FAILED[@]}"
]]

-- The functions come out through the PowerShell parser, because install.ps1
-- calls Main as soon as it is loaded.
local PS1 = [==[
param($Root, $Source, $Destination)
Set-StrictMode -Version 3.0
$ErrorActionPreference = "Stop"
$ast = [System.Management.Automation.Language.Parser]::ParseFile("$Root/install.ps1", [ref]$null, [ref]$null)
foreach ($f in $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $true)) {
  . ([scriptblock]::Create($f.Extent.Text))
}
function Write-Warn {}; function Write-Dim {}; function Write-Fail {}
$DryRun = $false
$script:HomeDir = $HOME
$script:ScriptDir = $Root
$script:SourceGitRoot = $null
$script:SourceGitRootResolved = $false
$script:Installed = [System.Collections.Generic.List[string]]::new()
$script:Skipped = [System.Collections.Generic.List[string]]::new()
$script:Failed = [System.Collections.Generic.List[string]]::new()
[void](Copy-SilkFile $Source $Destination "test")
[Console]::Out.Write("$($script:Installed.Count) $($script:Skipped.Count) $($script:Failed.Count)")
]==]

local INSTALLED, SKIPPED = "1 0 0", "0 1 0"
local THEME = table.concat(vim.fn.readfile(SOURCE), "\n")

local function read(path)
  return vim.fn.filereadable(path) == 1 and table.concat(vim.fn.readfile(path), "\n") or nil
end

local function link(target, path)
  H.ok(vim.uv.fs_symlink(target, path), "could not link " .. path)
end

-- Each case lays out `dir`, then checks what the copy left behind. `dir/repo`
-- is a git repository the installer does not own.
local CASES = {
  {
    name = "writes a new file into directories that do not exist yet",
    dst = "config/deep/theme",
    status = INSTALLED,
    after = function(dir)
      H.eq(read(dir .. "/config/deep/theme"), THEME)
    end,
  },
  {
    name = "backs up a file before replacing it",
    before = function(dir)
      vim.fn.writefile({ "mine" }, dir .. "/config/theme")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(read(dir .. "/config/theme"), THEME)
      H.eq(read(dir .. "/config/theme.silkcircuit.bak"), "mine")
    end,
  },
  {
    name = "writes through a link and keeps it",
    before = function(dir)
      vim.fn.writefile({ "mine" }, dir .. "/synced/theme")
      link("../synced/theme", dir .. "/config/theme")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/theme"), "../synced/theme", "the link was replaced")
      H.eq(read(dir .. "/synced/theme"), THEME)
      H.eq(read(dir .. "/config/theme.silkcircuit.bak"), "mine")
    end,
  },
  {
    name = "leaves a file in somebody else's repo alone",
    dst = "repo/theme",
    before = function(dir)
      vim.fn.writefile({ "mine" }, dir .. "/repo/theme")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(read(dir .. "/repo/theme"), "mine")
    end,
  },
  {
    name = "leaves a link into somebody else's repo alone, through a chain",
    before = function(dir)
      vim.fn.writefile({ "mine" }, dir .. "/repo/theme")
      link(dir .. "/repo/theme", dir .. "/synced/theme")
      link("../synced/theme", dir .. "/config/theme")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(read(dir .. "/repo/theme"), "mine")
      H.eq(vim.uv.fs_readlink(dir .. "/config/theme"), "../synced/theme", "the link was replaced")
    end,
  },
  {
    name = "does not create a file in somebody else's repo through a stale link",
    before = function(dir)
      link(dir .. "/repo/gone", dir .. "/config/theme")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(read(dir .. "/repo/gone"), nil)
    end,
  },
  {
    name = "leaves a stale link that somebody else's repo tracks",
    dst = "repo/theme",
    before = function(dir)
      link(dir .. "/synced/gone", dir .. "/repo/theme")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/repo/theme"), dir .. "/synced/gone", "the link was replaced")
    end,
  },
  {
    name = "leaves no backup beside a link that somebody else's repo tracks",
    dst = "repo/theme",
    before = function(dir)
      vim.fn.writefile({ "mine" }, dir .. "/synced/theme")
      link(dir .. "/synced/theme", dir .. "/repo/theme")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(read(dir .. "/synced/theme"), "mine")
      H.eq(read(dir .. "/repo/theme.silkcircuit.bak"), nil)
    end,
  },
  {
    name = "resolves a relative link from where its folder really is",
    dst = "config/linked/theme",
    before = function(dir)
      vim.fn.mkdir(dir .. "/synced/deep/folder", "p")
      vim.fn.writefile({ "mine" }, dir .. "/synced/theme")
      link("../../theme", dir .. "/synced/deep/folder/theme")
      link(dir .. "/synced/deep/folder", dir .. "/config/linked")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(
        vim.uv.fs_readlink(dir .. "/config/linked/theme"),
        "../../theme",
        "the link was replaced"
      )
      H.eq(read(dir .. "/synced/theme"), THEME)
      H.eq(read(dir .. "/config/linked/theme.silkcircuit.bak"), "mine")
    end,
  },
  {
    name = "replaces a stale link with a real file",
    before = function(dir)
      link(dir .. "/synced/gone", dir .. "/config/theme")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/theme"), nil, "the stale link is still there")
      H.eq(read(dir .. "/config/theme"), THEME)
      H.eq(read(dir .. "/synced/gone"), nil, "the copy followed the stale link")
    end,
  },
}

local function run(command, case)
  local dir = vim.uv.fs_realpath(vim.fn.fnamemodify(vim.fn.tempname(), ":h")) .. "/installer"
  vim.fn.delete(dir, "rf")
  for _, name in ipairs({ "config", "synced", "repo" }) do
    vim.fn.mkdir(dir .. "/" .. name, "p")
  end
  vim.fn.system({ "git", "init", "-q", dir .. "/repo" })

  if case.before then
    case.before(dir)
  end
  local args = vim.list_extend({}, command)
  vim.list_extend(args, { H.root, SOURCE, dir .. "/" .. (case.dst or "config/theme") })
  H.eq(vim.fn.system(args), case.status, "installed, skipped and failed counts")
  case.after(dir)
  vim.fn.delete(dir, "rf")
end

describe("installer", function()
  local script = vim.fn.tempname() .. ".ps1"
  vim.fn.writefile(vim.split(PS1, "\n"), script)

  for _, case in ipairs(CASES) do
    it("install.sh " .. case.name, function()
      run({ "bash", "-c", SH, "bash" }, case)
    end)

    it("install.ps1 " .. case.name, function()
      if vim.fn.executable("pwsh") == 0 then
        H.note("pwsh is not installed, so install.ps1 was not exercised")
        return
      end
      run({ "pwsh", "-NoProfile", "-NonInteractive", "-File", script }, case)
    end)
  end
end)
