# foot

Colors for [foot](https://codeberg.org/dnkl/foot), the Wayland terminal.

## Install

```bash
mkdir -p ~/.config/foot
cp extras/foot/silkcircuit-*.ini ~/.config/foot/
```

Then at the top of `~/.config/foot/foot.ini`, above any `[section]`:

```ini
include=~/.config/foot/silkcircuit-neon.ini
```

Needs foot 1.26 or newer, which is where the two color sections in these files,
`[colors-dark]` and `[colors-light]`, arrived. An older foot rejects them.

foot starts on the dark section, which holds the variant you picked; the light
one is always Dawn. Bind `color-theme-toggle` to switch between them, or set
`initial-color-theme=light` to start on Dawn. foot does not follow the system
appearance by itself.

The installer copies the files and prints the line to add: `./install.sh`, or
`./install.sh --variant neon` for just that one.

## Files

<!-- extras:start target=foot -->

| Variant | File                                  |
| ------- | ------------------------------------- |
| neon    | `extras/foot/silkcircuit-neon.ini`    |
| vibrant | `extras/foot/silkcircuit-vibrant.ini` |
| soft    | `extras/foot/silkcircuit-soft.ini`    |
| glow    | `extras/foot/silkcircuit-glow.ini`    |
| dawn    | `extras/foot/silkcircuit-dawn.ini`    |

<!-- extras:end -->
