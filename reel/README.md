# The SilkCircuit reel

A 60 second film of the theme, drawn from real terminal screens. Every
character on screen is a cell captured from the real app, set as a glyph in
WebGL and flown through 3D. Each frame is a pure function of film time, so a
render comes out the same every time.

`cues.json` is the edit. The picture and the score both cut to it.
`CONTRACT.md` describes the data that passes between the parts.

| Part         | What it does                                                           |
| ------------ | ---------------------------------------------------------------------- |
| `capture/`   | Runs each app in a throwaway home and saves its screen as `data/`      |
| `web/`       | The film: `film.js` is the timeline, the rest draws glyphs and threads |
| `score/`     | Synthesizes the music from the cues                                    |
| `render.mjs` | Plays the film in headless Chrome and pipes frames to ffmpeg           |

## Render it

You need bun, Node, uv, ffmpeg, Google Chrome, JetBrainsMono Nerd Font, and the
apps being filmed.

```sh
bun install
capture/run                       # every app in every variant, then checks
uv run score/score.py             # out/score.wav

# A contact sheet of a few moments, for looking at while you work
node render.mjs sheet --at 0,12,28,45,58 --cols 3 --out out/sheet.png

# The film
node render.mjs film --size 1920x1080 --audio out/score.wav --out out/film.mp4
node render.mjs film --size 3840x2160 --audio out/score.wav --out out/film-4k.mp4
```

Captures read the theme from this checkout, so refilm an app after changing its
colors: `capture/run delta`, or `capture/run delta-dawn` for one variant.

## What is real

The apps, their themes and their output are real. The Rust project on screen,
its git history and the shell history were made up for the film. btop's network
graph shows traffic the capture script sends to itself. The user name and tmux
host label are replaced.
