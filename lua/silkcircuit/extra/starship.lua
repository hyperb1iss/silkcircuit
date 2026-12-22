local M = {}

local prompt = require("silkcircuit.extra.prompt")

local TEMPLATE = [==[
palette = "silkcircuit"

format = """
[](bg:background fg:segment_1)\
$os\
$username\
$hostname\
[ ](bold bg:segment_1)\
[](bg:segment_2 fg:segment_1)\
$directory\
[](bg:segment_3 fg:segment_2)\
$git_branch\
$git_status\
[](bg:segment_4 fg:segment_3)\
$python\
$kubernetes\
[](bg:segment_5 fg:segment_4)\
[](bg:background fg:segment_5)\
$character\
"""

# Disable the blank line at the start of the prompt
add_newline = false
command_timeout = 1000

[character]
success_symbol = "[➤](bold fg:segment_5) "
error_symbol = "[➤](bold fg:red) "

# OS module
[os]
format = '[ $symbol]($style)'
style = "bold fg:foreground_1 bg:segment_1"
disabled = false

[os.symbols]
Alpine = ""
Amazon = ""
Android = ""
Arch = ""
CachyOS = ""
CentOS = ""
Debian = ""
DragonFly = "🐉"
Emscripten = "🔗"
EndeavourOS = ""
Fedora = ""
FreeBSD = ""
Garuda = ""
Gentoo = ""
HardenedBSD = "聯"
Illumos = "🐦"
Linux = ""
Macos = ""
Manjaro = ""
Mariner = ""
MidnightBSD = "🌘"
Mint = ""
NetBSD = ""
NixOS = ""
OpenBSD = ""
OpenCloudOS = "☁️"
openEuler = ""
openSUSE = ""
OracleLinux = "⊂⊃"
Pop = ""
Raspbian = ""
Redhat = ""
RedHatEnterprise = ""
Redox = "🧪"
Solus = ""
SUSE = ""
Ubuntu = ""
Unknown = ""
Windows = ""

# Username module
[username]
style_user = "bold fg:foreground_1 bg:segment_1"
style_root = "bold fg:foreground_root bg:segment_1"
format = '[ $user]($style)'
disabled = false
show_always = true

# Hostname configuration for SSH awareness
[hostname]
style = "bold fg:foreground_host bg:segment_1"
ssh_only = true
format = '[@$hostname]($style)'
trim_at = "."
disabled = false

# Directory module
[directory]
truncation_length = 3
truncation_symbol = "…/"
style = "bold fg:foreground_2 bg:segment_2"
format = "[ $path ]($style)"

# Git branch module
[git_branch]
symbol = " "
style = "bold fg:foreground_3 bg:segment_3"
format = "[ $symbol$branch ]($style)"

# Git status module
# ignore_submodules: scanning submodules made this module regularly blow
# past command_timeout and drop out of the prompt entirely
[git_status]
ignore_submodules = true
style = "bold fg:foreground_3 bg:segment_3"
format = "[$all_status]($style)"

# Python module
[python]
symbol = " "
style = "bold fg:foreground_4 bg:segment_4"
format = '([ $symbol($${virtualenv}) ]($style))'
detect_extensions = ["py"]
detect_files = [
  "requirements.txt",
  "pyproject.toml",
  "Pipfile",
  "tox.ini",
  "setup.py",
]
disabled = false

# Kubernetes context — shouts when on prod
[kubernetes]
symbol = "󱃾 "
format = "[ $symbol$context ]($style)"
style = "bold fg:foreground_4 bg:segment_4"
disabled = false
contexts = [
  { context_pattern = ".*[Pp][Rr][Oo][Dd].*", context_alias = "PROD", style = "bold fg:foreground_warning bg:warning", symbol = " " },
  # EKS contexts — strip region (e.g., eks-us-west-2-int → eks-int)
  { context_pattern = "eks-[a-z]+-[a-z]+-\\d+-(?P<env>.*)", context_alias = "eks-$env", style = "bold fg:foreground_4 bg:segment_4" },
  # Fallback
  { context_pattern = ".*", style = "bold fg:foreground_4 bg:segment_4" }
]

# Time
[time]
disabled = true
format = '󱑍 [\[ $time \]]($style) '
time_format = "%T"

# Command duration
[cmd_duration]
min_time = 500
format = "took [$duration]($style) "
style = "bold fg:danger"

# Battery
[battery]
full_symbol = "󰁹 "
charging_symbol = "󰂄 "
discharging_symbol = "󰂃 "
unknown_symbol = "󰁽 "
empty_symbol = "󰂎 "
disabled = false

[[battery.display]]
threshold = 10
style = "bold red"

# Package version
[package]
symbol = "󰏗 "
style = "bold fg:danger"
disabled = false

# Shell indicator
[shell]
fish_indicator = "󰈺 "
powershell_indicator = "󰨊 "
bash_indicator = "󱆃 "
zsh_indicator = "󱐋 "
unknown_indicator = "󰀣 "
style = "cyan bold"
disabled = true

# Every colour above is named here, so a local tweak changes one line.
[palettes.silkcircuit]
background = "${starship.background}"
segment_1 = "${starship.segment_1}"
segment_2 = "${starship.segment_2}"
segment_3 = "${starship.segment_3}"
segment_4 = "${starship.segment_4}"
segment_5 = "${starship.segment_5}"
foreground_1 = "${starship.foreground_1}"
foreground_2 = "${starship.foreground_2}"
foreground_3 = "${starship.foreground_3}"
foreground_4 = "${starship.foreground_4}"
foreground_root = "${starship.foreground_root}"
foreground_host = "${starship.foreground_host}"
foreground_warning = "${starship.foreground_warning}"
warning = "${starship.warning}"
danger = "${starship.danger}"
red = "${red}"
cyan = "${cyan}"
]==]

function M.generate(colors)
  local variables = vim.tbl_extend("force", colors, { starship = prompt.colors(colors) })
  return require("silkcircuit.extra").template(TEMPLATE, variables)
end

return M
