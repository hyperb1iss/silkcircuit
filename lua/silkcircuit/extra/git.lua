local M = {}

-- Every colour value is quoted. '#' opens a comment in a git config file, so an
-- unquoted "#e135ff bold" parses as an empty value and the slot silently falls
-- back to the git default.
--
-- The body in the pretty format carries no color. A pager resets attributes
-- at every newline, so one color code at the start of %b only survives its
-- first line; git recolors its own output per line for the same reason.
--
-- syntax-theme names the bat theme by its file stem, not by the name inside the
-- plist: that is what bat matches on, so extras/bat/silkcircuit-neon.tmTheme is
-- "silkcircuit-neon" no matter what the plist calls itself.
--
-- Changed lines in the delta block sit on diff_add and diff_delete, which the
-- contrast tests hold every syntax color to. The palette has no stronger step
-- of either for the words that changed, so those keep delta's own `auto`
-- background. Syntax colors read as low as 2:1 on it, so the words are fg.
local TEMPLATE = [[
[color]
	ui = auto

[color "branch"]
	current = "${purple} bold"
	local = "${cyan}"
	remote = "${pink_bright}"
	upstream = "${blue}"
	plain = "${fg}"

[color "decorate"]
	branch = "${purple} bold"
	remoteBranch = "${pink_bright}"
	tag = "${yellow} bold"
	stash = "${cyan}"
	HEAD = "${pink} bold"
	grafted = "${red}"

[color "diff"]
	meta = "${purple} bold"
	frag = "${pink_bright} bold"
	func = "${cyan}"
	context = "${fg_dark}"
	old = "${git_delete}"
	new = "${git_add}"
	commit = "${purple} bold"
	whitespace = "${red} reverse"

[color "status"]
	header = "${fg_dark}"
	added = "${git_add} bold"
	changed = "${git_change} bold"
	untracked = "${cyan} bold"
	deleted = "${git_delete} bold"
	branch = "${yellow} bold"
	nobranch = "${red} bold"
	unmerged = "${red} bold"
	localBranch = "${purple}"
	remoteBranch = "${pink_bright}"

[color "interactive"]
	prompt = "${purple} bold"
	header = "${pink_bright}"
	help = "${cyan}"
	error = "${red}"

[color "grep"]
	context = "${fg_dark}"
	filename = "${purple} bold"
	function = "${cyan}"
	linenumber = "${pink_bright}"
	column = "${purple_muted}"
	match = "${yellow} bold"
	selected = "${fg_dark}"
	separator = "${cyan}"

[pretty]
	silkcircuit = "%C(${purple} bold)commit %H%Creset%C(auto)%d%n%C(${fg})Author: %C(${pink_bright})%an <%ae>%Creset%n%C(${fg})Date:   %C(${cyan})%ad%Creset%n%n%C(${pink_soft} bold)    %s%Creset%n%n%w(0,4,4)%b"

[delta "${meta.slug}"]
	${meta.appearance} = true
	navigate = true
	line-numbers = true
	side-by-side = false
	syntax-theme = "${meta.slug}"
	file-style = "${yellow} bold"
	file-decoration-style = "${yellow} ul"
	hunk-header-style = "file line-number syntax"
	hunk-header-decoration-style = "${cyan} box"
	hunk-header-file-style = "${cyan} bold"
	hunk-header-line-number-style = "${pink_bright}"
	commit-style = "${purple} bold"
	commit-decoration-style = "${purple} box ul"
	line-numbers-left-style = "${purple_muted}"
	line-numbers-right-style = "${purple_muted}"
	line-numbers-zero-style = "${fg_gutter}"
	line-numbers-minus-style = "${git_delete} bold"
	line-numbers-plus-style = "${git_add} bold"
	minus-style = "syntax ${diff_delete}"
	minus-emph-style = "${fg} auto bold"
	plus-style = "syntax ${diff_add}"
	plus-emph-style = "${fg} auto bold"
	zero-style = "syntax"
	whitespace-error-style = "${red} reverse"
	blame-palette = "${bg} ${bg_highlight} ${selection_highlight} ${bg_visual}"

# The delta feature above only takes effect once you ask for it. Uncomment
# whichever of these you want, in this file or in your own config:
#
# [core]
# 	pager = delta
# [interactive]
# 	diffFilter = delta --color-only
# [delta]
# 	features = ${meta.slug}
#
# The log format is named rather than default, so reach for it with
# `git log --pretty=silkcircuit`, or make it the default with:
#
# [format]
# 	pretty = silkcircuit
]]

function M.generate(colors)
  return require("silkcircuit.extra").template(TEMPLATE, colors)
end

return M
