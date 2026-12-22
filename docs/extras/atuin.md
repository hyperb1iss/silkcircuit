# Atuin

Themes for [Atuin](https://atuin.sh/), the shell history search.

## Install

```bash
mkdir -p ~/.config/atuin/themes
cp extras/atuin/silkcircuit-*.toml ~/.config/atuin/themes/
```

Then open `~/.config/atuin/config.toml`, or `~/.atuin/config.toml` if you have
one, and set the name under `[theme]`:

```toml
name = "silkcircuit-neon"
```

The config Atuin generates already has a `[theme]` table, and a second one stops
Atuin from starting. Add the `[theme]` line only if yours has none.

Atuin 18.24 moved its files to `~/.atuin`. It still reads themes from
`~/.config/atuin/themes`, unless `~/.atuin/themes` exists. If you have that
folder, copy the files there instead.

Needs Atuin 18.18 or newer. Older releases do not know the `Syntax` colors these
files set, and skip the whole theme.

The installer picks the right folder, copies the files and prints the line to
add: `./install.sh`, or `./install.sh --variant neon` for just that one.

## Files

<!-- extras:start target=atuin -->

| Variant | File                                    |
| ------- | --------------------------------------- |
| neon    | `extras/atuin/silkcircuit-neon.toml`    |
| vibrant | `extras/atuin/silkcircuit-vibrant.toml` |
| soft    | `extras/atuin/silkcircuit-soft.toml`    |
| glow    | `extras/atuin/silkcircuit-glow.toml`    |
| dawn    | `extras/atuin/silkcircuit-dawn.toml`    |

<!-- extras:end -->
