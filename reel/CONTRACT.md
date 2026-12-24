# Reel interfaces

120 BPM, 60 fps, 60 s. One beat is 30 frames, one bar is 2 s. `cues.json` is
the edit; the score and the picture both cut to it.

## Screens: `data/stills/<app>-<variant>.json`

A real terminal screen, resolved to final colors.

    { "app": "nvim", "variant": "neon", "cols": 120, "rows": 34,
      "bg": 1183770,                       // 0xRRGGBB page color
      "cells": [[ch, fg, bg, style, width, ul, ulColor], ...],  // row-major, cols*rows
      "cursor": [x, y, visible, "block"|"bar"|"underline"] }

- `ch` is the grapheme, `" "` when blank. The trailing half of a wide cell has
  `ch: ""` and `width: 0`.
- `fg` and `bg` are 0xRRGGBB integers after inverse, dim, default and ANSI
  indexes are resolved against that variant's palette.
- `style` bits: 1 bold, 2 italic, 4 dim, 8 strikethrough.
- `ul`: 0 none, 1 line, 2 double, 3 curl, 4 dotted, 5 dashed. `ulColor` is
  0xRRGGBB, or -1 for the foreground.

## Live takes: `data/live/<name>.json`

    { "cols": 120, "rows": 34, "variant": "neon", "bg": ..., "seconds": 10.2,
      "marks": [{ "t": 2.0, "name": "completion" }],
      "frames": [{ "t": 0, "cells": [...full screen...], "cursor": [...] },
                 { "t": 0.183, "diff": [[index, ch, fg, bg, style, width, ul, ulColor], ...],
                   "cursor": [...] }] }

`t` is the real clock of the take. Nothing is retimed or reordered.

## Pairs: `data/pairs.json`

Every role in `INK_ROLES` against every surface in `INK_SURFACES` from
`tests/spec/contrast_spec.lua`, per variant, computed at capture time:
`{ "variants": { "neon": { "roles": [...], "surfaces": [...], "pairs": [[role, surface, fgInt, bgInt, ratio], ...] } } }`

## Score: `out/score.wav`

48 kHz stereo 24-bit, exactly 60.000 s, downbeat of bar 1 at sample 0.
