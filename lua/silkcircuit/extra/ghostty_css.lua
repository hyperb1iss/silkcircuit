-- GTK window chrome for Ghostty on Linux: headerbar, tabs, split dividers,
-- and the overlays. Colors come from the palette so the chrome and the
-- terminal surface can never drift.

local M = {}

local TEMPLATE = [[
@define-color sc_bg ${bg};
@define-color sc_bg_dark ${bg_dark};
@define-color sc_bg_elevated ${bg_highlight};
@define-color sc_fg ${fg};
@define-color sc_fg_muted ${fg_dark};
@define-color sc_accent ${purple};
@define-color sc_accent_hover ${accent_hover};
@define-color sc_cyan ${cyan};
@define-color sc_green ${green};
@define-color sc_red ${red};
@define-color sc_yellow ${yellow};

/* Headerbar */

headerbar {
  background: @sc_bg_dark;
  border-bottom: 1px solid alpha(@sc_accent, 0.2);
  color: @sc_fg;
}

headerbar:backdrop {
  background: @sc_bg_dark;
  color: @sc_fg_muted;
}

/* Tabs */

tabbar {
  background: @sc_bg_dark;
}

tabbar tab {
  color: @sc_fg_muted;
}

tabbar tab:checked {
  color: @sc_fg;
  background: @sc_bg;
  box-shadow: inset 0 2px 0 @sc_accent;
}

tabbar tab:hover:not(:checked) {
  color: @sc_fg;
  background: alpha(@sc_accent_hover, 0.08);
}

tabbar tab button:hover {
  color: @sc_red;
}

/* Splits */

.window .split paned > separator {
  background: alpha(@sc_accent, 0.4);
  background-clip: content-box;
  margin: 0;
  padding: 0;
}

/* URL overlay */

label.url-overlay {
  background: alpha(@sc_bg_elevated, 0.95);
  color: @sc_cyan;
  outline-color: alpha(@sc_accent, 0.4);
  outline-width: 1px;
  outline-style: solid;
  padding: 4px 8px;
}

label.url-overlay:hover {
  opacity: 0;
}

label.url-overlay.left {
  border-radius: 0 6px 0 0;
}

label.url-overlay.right {
  border-radius: 6px 0 0 0;
}

/* Search */

.search-overlay {
  background: @sc_bg_elevated;
  outline-color: alpha(@sc_accent, 0.4);
  outline-width: 1px;
  outline-style: solid;
  padding: 6px 8px;
  margin: 8px;
  border-radius: 8px;
}

/* Key state */

.key-state-overlay {
  background: @sc_bg_elevated;
  color: @sc_accent;
  outline-color: alpha(@sc_accent, 0.4);
  outline-width: 1px;
  outline-style: solid;
  padding: 6px 10px;
  margin: 8px;
  border-radius: 8px;
}

/* Resize */

label.resize-overlay {
  background: alpha(@sc_bg_elevated, 0.9);
  color: @sc_accent;
  outline-color: alpha(@sc_accent, 0.3);
  outline-width: 1px;
  outline-style: solid;
  padding: 4px 8px;
  border-radius: 6px;
}

/* Command palette */

.command-palette-search {
  background: @sc_bg_elevated;
  color: @sc_fg;
}

.command-palette-search > image:first-child {
  color: @sc_accent;
  margin-left: 8px;
  margin-right: 4px;
}

.command-palette-search > image:last-child {
  color: @sc_fg_muted;
  margin-left: 4px;
  margin-right: 8px;
}

/* Bell */

.surface .bell-overlay {
  border-color: alpha(@sc_accent, 0.5);
  border-width: 3px;
  border-style: solid;
}

/* Process exit */

.child-exited.normal revealer widget {
  background-color: alpha(@sc_green, 0.3);
}

.child-exited.abnormal revealer widget {
  background-color: alpha(@sc_red, 0.3);
}

.surface progressbar.error trough progress {
  background-color: alpha(@sc_red, 0.4);
}

/* Read-only */

.surface .readonly_overlay {
  color: @sc_yellow;
  padding: 8px;
  margin: 8px;
  border-radius: 6px;
  outline-color: alpha(@sc_yellow, 0.3);
  outline-width: 1px;
  outline-style: solid;
}

/* Clipboard confirmation */

.clipboard-confirmation-dialog list {
  background: none;
}

.clipboard-confirmation-dialog list > row {
  border: none;
  margin-bottom: 12px;
}

.clipboard-confirmation-dialog list > row:last-child {
  margin-bottom: 0;
}

.clipboard-confirmation-dialog .clipboard-overlay {
  border-radius: 10px;
}

.clipboard-confirmation-dialog .clipboard-contents {
  filter: blur(0px);
  transition: filter 0.3s ease;
  border-radius: 10px;
  background: @sc_bg_elevated;
}

.clipboard-confirmation-dialog .clipboard-contents.blurred {
  filter: blur(5px);
}
]]

function M.generate(colors)
  return require("silkcircuit.extra").template(TEMPLATE, colors)
end

return M
