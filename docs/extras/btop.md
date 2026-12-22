# btop

Themes for [btop](https://github.com/aristocratos/btop): box borders, the CPU,
memory, network, and process gradients, meters, and the selected row.

## Install

```bash
mkdir -p ~/.config/btop/themes
cp extras/btop/silkcircuit-*.theme ~/.config/btop/themes/
```

Then pick one inside btop: `Esc`, Options, Color theme, silkcircuit-neon.
Or set it yourself in `~/.config/btop/btop.conf` while btop is closed, since it
saves its settings on exit:

```ini
color_theme = "silkcircuit-neon"
truecolor = True
```

The installer copies the files and prints those menu steps: `./install.sh`, or
`./install.sh --variant neon` for just that one.

## Color mapping

| Box          | Color                       |
| ------------ | --------------------------- |
| CPU          | purple through pink to cyan |
| Memory       | cyan                        |
| Network      | pink and cyan               |
| Process list | green outline               |

Box titles are magenta throughout, rather than per box.

## Colors look washed out

btop draws 24-bit color unless it is told not to. Check that `truecolor = True`
is set in `btop.conf` and that you are not starting it with `--low-color`.

## Files

<!-- extras:start target=btop -->

| Variant | File                                    |
| ------- | --------------------------------------- |
| neon    | `extras/btop/silkcircuit-neon.theme`    |
| vibrant | `extras/btop/silkcircuit-vibrant.theme` |
| soft    | `extras/btop/silkcircuit-soft.theme`    |
| glow    | `extras/btop/silkcircuit-glow.theme`    |
| dawn    | `extras/btop/silkcircuit-dawn.theme`    |

<!-- extras:end -->
