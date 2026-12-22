# Slack

Themes for Slack, which imports ten colors as one comma-separated line.

## Install

1. Click your profile picture, then Preferences, Appearance, Custom theme.
2. Next to Theme Colors, click Import theme.
3. Click "Paste your legacy theme colors", paste the last line of
   `extras/slack/silkcircuit-neon.txt`, and click Apply.

Legacy is Slack's word for the ten-color format from before its redesign. Slack
now maps those ten onto its own theme colors, so not every slot shows up exactly.
Each file lists the ten by name above the line.

The installer stages all five and prints the line to paste: `./install.sh`.

## What Slack lets you theme

The sidebar and top bar, the selected item, the presence dot, and the mention
badge. The message pane follows Slack's own light or dark setting and
takes no custom colors, so pair the dark variants with Slack in dark mode and
dawn with light mode.

## Files

<!-- extras:start target=slack -->

| Variant | File                                   |
| ------- | -------------------------------------- |
| neon    | `extras/slack/silkcircuit-neon.txt`    |
| vibrant | `extras/slack/silkcircuit-vibrant.txt` |
| soft    | `extras/slack/silkcircuit-soft.txt`    |
| glow    | `extras/slack/silkcircuit-glow.txt`    |
| dawn    | `extras/slack/silkcircuit-dawn.txt`    |

<!-- extras:end -->
