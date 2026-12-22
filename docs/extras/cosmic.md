# COSMIC Desktop

Desktop themes for [COSMIC](https://system76.com/cosmic), System76's desktop
environment.

## Install through Settings

1. Settings, Desktop, Appearance.
2. Import, then pick `extras/cosmic/silkcircuit-neon.ron`.
3. On COSMIC 1.12 and newer, Import saves the theme to your list, so click it
   there to switch. Older releases apply it right away. COSMIC keeps a light and
   a dark theme, so Dawn only shows in light mode and the others in dark mode.

The installer stages all five at
`~/.config/silkcircuit/cosmic/` so the import dialog has somewhere stable to
point at, and prints the command below: `./install.sh`.

## Install from the command line

Since COSMIC 1.0.3 one command imports a theme and switches to it, light or dark
mode included:

```bash
cosmic-settings appearance import extras/cosmic/silkcircuit-neon.ron
```

Copying a `.ron` file into `~/.config/cosmic` does nothing. COSMIC keeps one file
per setting there and ignores the rest.

## Files

<!-- extras:start target=cosmic -->

| Variant | File                                    |
| ------- | --------------------------------------- |
| neon    | `extras/cosmic/silkcircuit-neon.ron`    |
| vibrant | `extras/cosmic/silkcircuit-vibrant.ron` |
| soft    | `extras/cosmic/silkcircuit-soft.ron`    |
| glow    | `extras/cosmic/silkcircuit-glow.ron`    |
| dawn    | `extras/cosmic/silkcircuit-dawn.ron`    |

<!-- extras:end -->
