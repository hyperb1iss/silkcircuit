#!/usr/bin/env python3
"""Lay one terminal capture per variant out as slanted panels in a single SVG.

scripts/shots takes the captures and rasterizes the result. Usage:

    compose_variants.py OUT.svg FONT CELL NAME PALETTE.json CAPTURE.ans [NAME PALETTE CAPTURE ...]

CELL is how wide FONT draws one character, as a share of the font size.

The text comes from `tmux capture-pane -e`, so every color in the image is one
the theme really put on screen. Only the panel names and the accent bars are
drawn here, and those read the generated palette.
"""

import json
import re
import sys
from html import escape
from pathlib import Path

PANEL = 440  # width of one panel
SLANT = 44  # how far a dividing line leans over the full height
EDGE = 5  # thickness of a dividing line
MARGIN = 34  # clear space between a panel's edge and its text
TOP = 70
FONT_SIZE = 28
LINE = 43
FOOTER = 178
ACCENTS = ("purple", "pink", "cyan", "coral", "yellow", "green")

SGR = re.compile(r"\x1b\[([0-9;:]*)m")


def runs(line, default):
    """Split one captured line into (column, text, color, bold, italic)."""
    column, color, bold, italic = 0, default, False, False
    for index, part in enumerate(SGR.split(line)):
        if index % 2 == 0:
            if part.strip():
                yield column, part, color, bold, italic
            column += len(part)
            continue
        codes = [int(code or 0) for code in re.split("[;:]", part)]
        while codes:
            code = codes.pop(0)
            if code == 0:
                color, bold, italic = default, False, False
            elif code in (1, 22):
                bold = code == 1
            elif code in (3, 23):
                italic = code == 3
            elif code == 39:
                color = default
            elif code in (38, 48) and codes[:1] == [2]:
                if code == 38:
                    color = "#{:02x}{:02x}{:02x}".format(*codes[1:4])
                del codes[:4]


def panel(index, last, name, palette, lines, height, advance):
    left = index * PANEL
    lean = 0 if index == 0 else SLANT / 2
    end = 0 if last else SLANT / 2
    right = left + PANEL
    corners = f"{left + lean},0 {right + end},0 {right - end},{height} {left - lean},{height}"
    yield f'<polygon points="{corners}" fill="{palette["bg"]}"/>'
    if index:
        edge = f"{left + lean},0 {left + lean + EDGE},0 {left - lean + EDGE},{height} {left - lean},{height}"
        yield f'<polygon points="{edge}" fill="{palette["purple"]}"/>'

    text = left + MARGIN + SLANT / 2
    for row, line in enumerate(lines):
        y = TOP + row * LINE
        for column, content, color, bold, italic in runs(line, palette["fg"]):
            indent = len(content) - len(content.lstrip())
            style = (' font-weight="bold"' if bold else "") + (
                ' font-style="italic"' if italic else ""
            )
            yield (
                f'<text x="{text + (column + indent) * advance:.1f}" y="{y}" fill="{color}"'
                f' xml:space="preserve"{style}>{escape(content.strip())}</text>'
            )

    base = height - FOOTER
    yield (
        f'<text x="{text}" y="{base + 72}" fill="{palette["purple"]}" font-size="44"'
        f' font-weight="bold">{escape(name)}</text>'
    )
    for slot, role in enumerate(ACCENTS):
        yield (
            f'<rect x="{text + slot * 54}" y="{base + 100}" width="54" height="16"'
            f' fill="{palette[role]}"/>'
        )


def main():
    out, font, cell, *rest = sys.argv[1:]
    advance = FONT_SIZE * float(cell)
    variants = [rest[i : i + 3] for i in range(0, len(rest), 3)]
    captures = [Path(v[2]).read_text(encoding="utf-8").rstrip("\n").split("\n") for v in variants]
    height = TOP + max(map(len, captures)) * LINE + FOOTER - LINE // 2
    width = PANEL * len(variants)

    body = []
    for index, ((name, palette, _), lines) in enumerate(zip(variants, captures, strict=True)):
        data = json.loads(Path(palette).read_text(encoding="utf-8"))
        colors = {role: value["hex"] for role, value in data["colors"].items()}
        last = index == len(variants) - 1
        body.extend(panel(index, last, name, colors, lines, height, advance))

    Path(out).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}"'
        f' font-family="{escape(font, quote=True)}" font-size="{FONT_SIZE}">'
        f'<clipPath id="frame"><rect width="{width}" height="{height}" rx="18"/></clipPath>'
        f'<g clip-path="url(#frame)">{"".join(body)}</g></svg>',
        encoding="utf-8",
    )


main()
