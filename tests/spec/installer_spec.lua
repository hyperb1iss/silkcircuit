-- install.sh and install.ps1 copy theme files into config directories people
-- have often already linked somewhere else. Both have to make the same call
-- about every one of those layouts, so each case below runs against both.
--
-- Only the copy function, and the steps that do more than call it, are lifted
-- out of each script. Running the installer itself would detect and configure
-- whatever this machine has installed. HOME points into the case's own folder,
-- so nothing here can reach the real one.

local H = require("helpers")
local describe, it = H.describe, H.it

local SOURCE = H.root .. "/extras/btop/silkcircuit-neon.theme"

local SH = [==[
SCRIPT_DIR="$1"; SKIPPED=(); INSTALLED=(); FAILED=(); DRY_RUN="$5"
EXTRAS_DIR="$1/extras"; SELECTED=(neon); PRIMARY=neon; VARIANT=neon
export HOME="$6"; unset GIT_CONFIG_GLOBAL XDG_CONFIG_HOME
warn() { :; }; fail() { :; }; diminfo() { :; }; section() { :; }; success() { :; }
cmd_exists() { return 1; }
eval "$(awk '/^(git_root_of|external_git_root|theme_ready|safe_copy|copy_variants|single_slot_note|variant_label|set_k9s_skin|install_(k9s|lsd|git|vscode|claude))\(\) \{/,/^}/' "$SCRIPT_DIR/install.sh")"
if [[ "$4" == copy ]]; then
  safe_copy "$2" "$3" test
else
  set -euo pipefail
  XDG_CONFIG="$(dirname "$3")"
  "install_$4"
fi
printf '%s %s %s' "${#INSTALLED[@]}" "${#SKIPPED[@]}" "${#FAILED[@]}"
]==]

-- The functions come out through the PowerShell parser, because install.ps1
-- calls Main as soon as it is loaded. Starting PowerShell is slow, so one
-- process runs every case and writes each one's counts to a file.
local PS1 = [==[
param($Root, $Source, $CaseFile, $ResultFile)
Set-StrictMode -Version 3.0
$ErrorActionPreference = "Stop"
$ast = [System.Management.Automation.Language.Parser]::ParseFile("$Root/install.ps1", [ref]$null, [ref]$null)
foreach ($f in $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $true)) {
  . ([scriptblock]::Create($f.Extent.Text))
}
function Write-Warn {}; function Write-Dim {}; function Write-Fail {}
function Write-Host {}; function Write-Success {}
function Get-K9sConfigDir { $Destination }
function Resolve-ToolDir { $Destination }
Remove-Item Env:GIT_CONFIG_GLOBAL, Env:XDG_CONFIG_HOME -ErrorAction SilentlyContinue
$script:Purple = $script:Bold = $script:Reset = ""
$script:ScriptDir = $Root
$script:ExtrasDir = "$Root/extras"
$script:Selected = @("neon")
$script:Primary = $Variant = "neon"
$results = foreach ($case in (Get-Content -Raw $CaseFile | ConvertFrom-Json)) {
  $Destination = $case.dst
  $DryRun = $case.dry
  $env:HOME = $case.home
  $script:HomeDir = $case.profile
  $script:AppData = $script:HomeConfig = $script:ConfigRoot = Split-Path -Parent $Destination
  $script:SourceGitRoot = $null
  $script:SourceGitRootResolved = $false
  $script:Installed = [System.Collections.Generic.List[string]]::new()
  $script:Skipped = [System.Collections.Generic.List[string]]::new()
  $script:Failed = [System.Collections.Generic.List[string]]::new()
  try {
    if ($case.step -eq "copy") { [void](Copy-SilkFile $Source $Destination "test") } else { [void](& "Install-$($case.step)") }
    "$($script:Installed.Count) $($script:Skipped.Count) $($script:Failed.Count)"
  } catch {
    "stopped: $($_.Exception.Message)"
  }
}
[System.IO.File]::WriteAllLines($ResultFile, [string[]]$results)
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
    name = "replaces a link that loops with a real file",
    before = function(dir)
      link(dir .. "/config/theme", dir .. "/config/theme")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(read(dir .. "/config/theme"), THEME)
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

-- The k9s step also points config.yaml at the skin it installed. `dst` is the
-- k9s folder here, and the counts cover the one skin plus a skipped config.
local MINE = "k9s:\n  ui:\n    enableMouse: true"
local THEMED = "k9s:\n  ui:\n    skin: silkcircuit-neon\n    enableMouse: true"

local function k9s_config(path)
  vim.fn.mkdir(vim.fn.fnamemodify(path, ":h"), "p")
  vim.fn.writefile(vim.split(MINE, "\n"), path)
end

local K9S_CASES = {
  {
    name = "sets the skin in a k9s config and keeps a backup",
    before = function(dir)
      k9s_config(dir .. "/config/k9s/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(read(dir .. "/config/k9s/config.yaml"), THEMED)
      H.eq(read(dir .. "/config/k9s/config.yaml.silkcircuit.bak"), MINE)
    end,
  },
  {
    name = "leaves a k9s config in somebody else's repo alone",
    dst = "repo/k9s",
    before = function(dir)
      k9s_config(dir .. "/repo/k9s/config.yaml")
    end,
    status = "0 2 0",
    after = function(dir)
      H.eq(read(dir .. "/repo/k9s/config.yaml"), MINE)
      H.eq(vim.fn.readdir(dir .. "/repo/k9s"), { "config.yaml" }, "something was left in the repo")
    end,
  },
  {
    name = "leaves a k9s config linked into somebody else's repo alone",
    before = function(dir)
      k9s_config(dir .. "/repo/k9s.yaml")
      link("../../repo/k9s.yaml", dir .. "/config/k9s/config.yaml")
    end,
    status = "1 1 0",
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/k9s/config.yaml"), "../../repo/k9s.yaml")
      H.eq(read(dir .. "/repo/k9s.yaml"), MINE)
    end,
  },
  {
    name = "writes through a linked k9s config and keeps the link",
    before = function(dir)
      k9s_config(dir .. "/synced/k9s.yaml")
      link("../../synced/k9s.yaml", dir .. "/config/k9s/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/k9s/config.yaml"), "../../synced/k9s.yaml")
      H.eq(read(dir .. "/synced/k9s.yaml"), THEMED)
      H.eq(read(dir .. "/config/k9s/config.yaml.silkcircuit.bak"), MINE)
    end,
  },
  {
    name = "replaces a stale k9s config link with a real file",
    before = function(dir)
      link(dir .. "/synced/gone", dir .. "/config/k9s/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(
        vim.uv.fs_readlink(dir .. "/config/k9s/config.yaml"),
        nil,
        "the stale link is still there"
      )
      H.ok(read(dir .. "/config/k9s/config.yaml"):find("skin: silkcircuit-neon", 1, true))
      H.eq(read(dir .. "/synced/gone"), nil, "the write followed the stale link")
    end,
  },
  {
    name = "replaces a k9s config link that loops with a real file",
    before = function(dir)
      link(dir .. "/config/k9s/config.yaml", dir .. "/config/k9s/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.ok(read(dir .. "/config/k9s/config.yaml"):find("skin: silkcircuit-neon", 1, true))
    end,
  },
  {
    name = "does not name a k9s skin it could not install",
    before = function(dir)
      k9s_config(dir .. "/config/k9s/config.yaml")
      vim.fn.mkdir(dir .. "/repo/skins")
      link(dir .. "/repo/skins", dir .. "/config/k9s/skins")
    end,
    status = "0 2 0",
    after = function(dir)
      H.eq(read(dir .. "/config/k9s/config.yaml"), MINE)
    end,
  },
  {
    name = "changes no k9s file in a dry run",
    dry = true,
    before = function(dir)
      link(dir .. "/synced/gone", dir .. "/config/k9s/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/k9s/config.yaml"), dir .. "/synced/gone")
      H.eq(vim.fn.readdir(dir .. "/config/k9s"), { "config.yaml" })
    end,
  },
}
for _, case in ipairs(K9S_CASES) do
  case.step = "k9s"
  case.dst = case.dst or "config/k9s"
  table.insert(CASES, case)
end

-- The other steps that write outside the copy function.
local ME = "[user]\n\tname = me"

local STEP_CASES = {
  {
    name = "names no k9s skin in a dry run that the real run would skip",
    step = "k9s",
    dst = "config/k9s",
    dry = true,
    before = function(dir)
      vim.fn.mkdir(dir .. "/repo/skins")
      link(dir .. "/repo/skins", dir .. "/config/k9s/skins")
    end,
    status = "0 2 0",
  },
  {
    name = "keeps a k9s config link it cannot read through",
    step = "k9s",
    dst = "config/k9s",
    before = function(dir)
      k9s_config(dir .. "/synced/k9s.yaml")
      link(dir .. "/synced/k9s.yaml", dir .. "/config/k9s/config.yaml")
      vim.uv.fs_chmod(dir .. "/synced/k9s.yaml", 0)
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/k9s/config.yaml"), dir .. "/synced/k9s.yaml")
    end,
  },
  {
    name = "creates an lsd config when there is none",
    step = "lsd",
    dst = "config/lsd",
    status = INSTALLED,
    after = function(dir)
      H.ok(read(dir .. "/config/lsd/config.yaml"):find("theme: custom", 1, true))
    end,
  },
  {
    name = "keeps going past a stale lsd config link",
    step = "lsd",
    dst = "config/lsd",
    before = function(dir)
      link(dir .. "/synced/missing/gone", dir .. "/config/lsd/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.uv.fs_readlink(dir .. "/config/lsd/config.yaml"), dir .. "/synced/missing/gone")
    end,
  },
  {
    name = "creates no lsd config in somebody else's repo through a stale link",
    step = "lsd",
    dst = "config/lsd",
    before = function(dir)
      link(dir .. "/repo/lsd.yaml", dir .. "/config/lsd/config.yaml")
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(read(dir .. "/repo/lsd.yaml"), nil)
    end,
  },
  {
    name = "adds the git include",
    step = "git",
    dst = "config/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/home/.gitconfig")
    end,
    status = INSTALLED,
    after = function(dir)
      local config = read(dir .. "/home/.gitconfig")
      H.ok(config:find("silkcircuit-neon.gitconfig", 1, true), "no include in " .. config)
    end,
  },
  {
    name = "does not include git colors it could not install",
    step = "git",
    dst = "repo/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/home/.gitconfig")
    end,
    status = "0 2 0",
    after = function(dir)
      H.eq(read(dir .. "/home/.gitconfig"), ME)
    end,
  },
  {
    name = "leaves a global git config linked into somebody else's repo alone",
    step = "git",
    dst = "config/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/repo/gitconfig")
      link("../repo/gitconfig", dir .. "/home/.gitconfig")
    end,
    status = "1 1 0",
    after = function(dir)
      H.eq(read(dir .. "/repo/gitconfig"), ME)
    end,
  },
  {
    name = "leaves the config git falls back to alone when it is in somebody else's repo",
    step = "git",
    dst = "home/.config/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/repo/gitconfig")
      link(dir .. "/synced/gone", dir .. "/home/.gitconfig")
      link(dir .. "/repo/gitconfig", dir .. "/home/.config/git/config")
    end,
    status = "1 1 0",
    after = function(dir)
      H.eq(read(dir .. "/repo/gitconfig"), ME)
    end,
  },
  {
    name = "adds the git include past a stale link into somebody else's repo",
    step = "git",
    dst = "home/.config/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/home/.config/git/config")
      link(dir .. "/repo/gone", dir .. "/home/.gitconfig")
    end,
    status = INSTALLED,
    after = function(dir)
      local config = read(dir .. "/home/.config/git/config")
      H.ok(config:find("silkcircuit-neon.gitconfig", 1, true), "no include in " .. config)
      H.eq(read(dir .. "/repo/gone"), nil)
    end,
  },
  {
    name = "looks for the global git config under HOME, wherever the profile is",
    step = "git",
    dst = "config/git",
    profile = "synced",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/repo/gitconfig")
      link("../repo/gitconfig", dir .. "/home/.gitconfig")
    end,
    status = "1 1 0",
    after = function(dir)
      H.eq(read(dir .. "/repo/gitconfig"), ME)
    end,
  },
  {
    name = "reports a global git config it cannot change",
    step = "git",
    dst = "config/git",
    before = function(dir)
      vim.fn.writefile(vim.split(ME, "\n"), dir .. "/home/.gitconfig")
      vim.fn.writefile({}, dir .. "/home/.gitconfig.lock")
    end,
    status = "1 0 1",
    after = function(dir)
      H.eq(read(dir .. "/home/.gitconfig"), ME)
    end,
  },
  {
    name = "installs the VS Code extension",
    step = "vscode",
    dst = "home/.vscode/extensions",
    status = INSTALLED,
    after = function(dir)
      H.ok(read(dir .. "/home/.vscode/extensions/silkcircuit-theme/package.json"))
    end,
  },
  {
    name = "leaves an extensions folder in somebody else's repo alone",
    step = "vscode",
    before = function(dir)
      vim.fn.mkdir(dir .. "/repo/extensions")
      vim.fn.mkdir(dir .. "/home/.vscode")
      link(dir .. "/repo/extensions", dir .. "/home/.vscode/extensions")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(vim.fn.readdir(dir .. "/repo/extensions"), {})
    end,
  },
  {
    name = "leaves an extension with a folder linked into somebody else's repo alone",
    step = "vscode",
    dst = "home/.vscode/extensions",
    before = function(dir)
      vim.fn.mkdir(dir .. "/home/.vscode/extensions/silkcircuit-theme")
      link(dir .. "/repo", dir .. "/home/.vscode/extensions/silkcircuit-theme/themes")
    end,
    status = SKIPPED,
    after = function(dir)
      H.eq(vim.fn.readdir(dir .. "/repo"), { ".git" })
    end,
  },
  {
    name = "reports an extension folder it cannot create",
    step = "vscode",
    dst = "home/.vscode/extensions",
    before = function(dir)
      link(dir .. "/synced/missing/gone", dir .. "/home/.vscode/extensions/silkcircuit-theme")
    end,
    status = "0 0 1",
  },
  {
    name = "changes no permissions in a dry run",
    step = "claude",
    dry = true,
    before = function(dir)
      vim.fn.mkdir(dir .. "/home/.claude")
      vim.fn.writefile({ "mine" }, dir .. "/home/.claude/statusline.sh")
      vim.uv.fs_chmod(dir .. "/home/.claude/statusline.sh", 420)
    end,
    status = INSTALLED,
    after = function(dir)
      H.eq(vim.fn.getfperm(dir .. "/home/.claude/statusline.sh"), "rw-r--r--")
    end,
  },
}
vim.list_extend(CASES, STEP_CASES)

-- Tempname sits behind a link on macOS, and the cases compare real paths.
local ROOT = vim.uv.fs_realpath(vim.fn.fnamemodify(vim.fn.tempname(), ":h")) .. "/installer"

local function lay_out(case, dir)
  for _, name in ipairs({ "config", "synced", "repo", "home" }) do
    vim.fn.mkdir(dir .. "/" .. name, "p")
  end
  vim.fn.system({ "git", "init", "-q", dir .. "/repo" })
  if case.step and case.dst then
    vim.fn.mkdir(dir .. "/" .. case.dst, "p")
  end
  if case.before then
    case.before(dir)
  end
  return {
    dst = dir .. "/" .. (case.dst or "config/theme"),
    step = case.step or "copy",
    dry = case.dry or false,
    home = dir .. "/home",
    profile = dir .. "/" .. (case.profile or "home"),
  }
end

local function check(case, dir, status)
  H.eq(status, case.status, "installed, skipped and failed counts")
  if case.after then
    case.after(dir)
  end
end

local function run_powershell()
  local layouts = {}
  for i, case in ipairs(CASES) do
    layouts[i] = lay_out(case, ROOT .. "/ps1-" .. i)
  end
  local script, cases, results = ROOT .. "/run.ps1", ROOT .. "/cases.json", ROOT .. "/results"
  vim.fn.writefile(vim.split(PS1, "\n"), script)
  vim.fn.writefile({ vim.json.encode(layouts) }, cases)
  local pwsh = { "pwsh", "-NoProfile", "-NonInteractive", "-File", script }
  local out = vim.fn.system(vim.list_extend(pwsh, { H.root, SOURCE, cases, results }))
  H.ok(vim.fn.filereadable(results) == 1, "PowerShell wrote no results: " .. out)
  return vim.fn.readfile(results)
end

describe("installer", function()
  local statuses

  for i, case in ipairs(CASES) do
    it("install.sh " .. case.name, function()
      local dir = ROOT .. "/sh-" .. i
      local at = lay_out(case, dir)
      local bash = { "bash", "-c", SH, "bash", H.root, SOURCE }
      vim.list_extend(bash, { at.dst, at.step, tostring(at.dry), at.home })
      check(case, dir, vim.fn.system(bash))
    end)

    it("install.ps1 " .. case.name, function()
      if vim.fn.executable("pwsh") == 0 then
        H.note("pwsh is not installed, so install.ps1 was not exercised")
        return
      end
      statuses = statuses or run_powershell()
      check(case, ROOT .. "/ps1-" .. i, statuses[i])
    end)
  end
end)
