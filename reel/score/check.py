# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.5.5", "scipy==1.18.1"]
# ///
"""Measures reel/out/score.wav. `--stems` also renders each layer and prints the balance."""

import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
import score as S  # noqa: E402

SR = S.SR
SECTIONS = [
    ("silk", 0, 4),
    ("circuit", 4, 6),
    ("palette", 6, 10),
    ("neovim", 10, 20),
    ("vibrant", 20, 22),
    ("soft", 22, 24),
    ("glow", 24, 26),
    ("dawn", 26, 28),
    ("all five", 28, 30),
]
SECTIONS += [(f"land {t}", t, t + 2) for t in range(30, 42, 2)]
SECTIONS += [
    ("contrast", 42, 46),
    ("riser", 46, 47.5),
    ("breath", 47.55, 47.98),
    ("wall", 48, 54),
    ("hit", 54, 55),
    ("tail 55", 55, 57),
    ("tail 57", 57, 59),
    ("tail 59", 59, 59.9),
    ("end", 59.9, 60),
]
HITS = [4, 6, 10, *range(20, 44, 2), 48, 54]


def read(path):
    with wave.open(str(path), "rb") as w:
        assert (w.getnchannels(), w.getsampwidth(), w.getframerate()) == (2, 3, 48000)
        raw = np.frombuffer(w.readframes(w.getnframes()), np.uint8).reshape(-1, 3)
    q = (
        raw[:, 0].astype(np.int32)
        | raw[:, 1].astype(np.int32) << 8
        | raw[:, 2].astype(np.int8).astype(np.int32) << 16
    )
    return q.reshape(-1, 2).T / 2**23


def level(x, a, b):
    y = x[:, S.smp(a) : S.smp(b)]
    return -0.691 + 10 * np.log10(np.sum(np.mean(y**2, axis=1)) + 1e-14)


def onset_ms(x, t, lo=None):
    """Steepest rise of short-time energy near t, in ms from the grid."""
    m = x.sum(0) if lo is None else S.shape_fft(x.sum(0), S.band(lo))
    i, w = S.smp(t), S.smp(0.06)
    seg = m[i - w - 96 : i + w] ** 2
    e = np.convolve(seg, np.ones(48) / 48, "valid")
    e = np.log10(e + 1e-7)
    d = e[48:] - e[:-48]
    return (np.argmax(d) - w - 48) / 48, d.max() * 10  # the split between the two 1 ms windows


def main():
    path = S.OUT
    x = read(path)
    print(f"samples {x.shape[1]} ({x.shape[1] / SR:.6f} s)   first {x[:, 0]}  last {x[:, -1]}")
    err = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-i",
            str(path),
            "-af",
            "ebur128=peak=true",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    ).stderr
    tail = err[err.rfind("Summary") :]
    print(
        "ffmpeg ebur128:",
        ", ".join(
            re.sub(r"\s+", " ", m) for m in re.findall(r"(?:I|LRA|Peak):\s+-?[\d.]+ \w+", tail)
        ),
    )
    print("dc offset L/R:", x.mean(1), " peak", np.abs(x).max())

    k = S.k_weight(x)
    print("\nsection      LUFS   peak   crest  <120  120-400  400-2k  2-5k  5k+   corr  corr<150")
    bands = [
        S.shape_fft(x, S.band(a, b, 6))
        for a, b in ((None, 120), (120, 400), (400, 2000), (2000, 5000), (5000, None))
    ]
    lows = S.shape_fft(x, S.band(None, 150, 8))
    for name, a, b in SECTIONS:
        s = slice(S.smp(a), S.smp(b))
        y = x[:, s]
        rms = np.sqrt(np.mean(y**2)) + 1e-9
        tot = np.mean(y**2) + 1e-14
        sh = [10 * np.log10(np.mean(q[:, s] ** 2) / tot + 1e-9) for q in bands]

        def co(z):
            return np.sum(z[0] * z[1]) / (np.sqrt(np.sum(z[0] ** 2) * np.sum(z[1] ** 2)) + 1e-12)

        pk = np.abs(y).max() + 1e-9
        print(
            f"{name:10s} {level(k, a, b):6.1f} {20 * np.log10(pk):6.1f} {20 * np.log10(pk / rms):6.1f}  "
            + " ".join(f"{v:6.1f}" for v in sh)
            + f"  {co(y):5.2f} {co(lows[:, s]):5.2f}"
        )

    print("\nonsets, ms from grid (rise dB):")
    print(
        "  lift:",
        "  ".join(f"{t}: {level(x, t, t + 0.03) - level(x, t - 0.03, t):+.0f}" for t in HITS),
        " (dB, 30 ms after against 30 ms before)",
    )
    print(
        "  >2k :",
        "  ".join(f"{t}: {o:+.1f} ({r:.0f})" for t in HITS for o, r in [onset_ms(x, t, 2000)]),
    )

    # Discontinuities: a lone jump far above the sample-to-sample motion around it.
    d3 = np.abs(np.diff(x, n=3, axis=1))
    w = 480
    n = d3.shape[1] // w * w
    d3 = np.pad(d3, ((0, 0), (w // 2, 0)))  # so an onset on the grid lands mid-block
    blk = d3[:, :n].reshape(2, -1, w)
    ratio = blk.max(2) / (np.sqrt(np.mean(blk**2, axis=2)) + 1e-6)
    big = np.argwhere((ratio > 14) & (blk.max(2) > 0.01))
    print(
        "\nlone sample jumps:",
        [(round(float(b) * w / SR, 2), round(float(ratio[c, b]), 1)) for c, b in big[:12]]
        or "none",
    )
    step = np.abs(np.diff(x, axis=1)).max(0)
    print(f"largest step between samples: {step.max():.3f} at {step.argmax() / SR:.4f} s")

    # Peaks that stand above their third-octave neighborhood in the long-term spectrum.
    sp = np.zeros(8193)
    m = x.sum(0)
    for i in range(0, len(m) - 16384, 8192):
        sp += np.abs(np.fft.rfft(m[i : i + 16384] * np.hanning(16384))) ** 2
    f = np.fft.rfftfreq(16384, 1 / SR)
    L = 10 * np.log10(sp / sp.sum() + 1e-15)
    third = [
        (fc, 10 * np.log10(sp[(f >= fc / 2 ** (1 / 6)) & (f < fc * 2 ** (1 / 6))].sum() / sp.sum()))
        for fc in 1000 * 2.0 ** (np.arange(-14, 13) / 3)
    ]
    print("\nthird octaves, dB of total:\n " + "  ".join(f"{fc:.0f}:{v:.0f}" for fc, v in third))
    top = [i for i in np.argsort(L)[::-1][:400] if L[i] == L[max(0, i - 6) : i + 7].max()][:8]
    print("strongest partials:", ", ".join(f"{f[i]:.0f} Hz {L[i]:.1f} dB" for i in top))

    if "--stems" in sys.argv:
        _, stems = S.render(False)
        gain = level(k, 48, 54)
        sums = sum(s.astype(float) for s in stems.values())[:, S.PRE :]
        ref = level(S.k_weight(sums), 48, 54)
        cols = [
            ("silk", 0, 4),
            ("circ", 4, 6),
            ("pal", 6, 10),
            ("nvim", 10, 20),
            ("vibr", 20, 22),
            ("soft", 22, 24),
            ("glow", 24, 26),
            ("dawn", 26, 28),
            ("five", 28, 30),
            ("ev1", 30, 36),
            ("ev2", 36, 42),
            ("contr", 42, 47.5),
            ("wall", 48, 54),
            ("hit", 54, 55),
            ("tail", 55, 58),
        ]
        print("\nlayer loudness, LUFS as mixed\n" + " " * 9 + "".join(f"{c[0]:>7s}" for c in cols))
        for name, s in stems.items():
            ks = S.k_weight(s[:, S.PRE :].astype(float))
            print(
                f"{name:9s}"
                + "".join(
                    f"{v:7.1f}" if (v := level(ks, a, b) + gain - ref) > -70 else "      ."
                    for _, a, b in cols
                )
            )
    else:
        S.compose(S.Mix())
    keys()


def keys():
    """Reads the note list, not the audio."""
    names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

    def nm(m):
        return f"{names[m % 12]}{m // 12 - 1}"

    out = []
    for layer, t, _, m in S.NOTES:
        c = next((c for c in S.CHORDS[::-1] if c["t"] <= max(t, 0) + 1e-6), S.CHORDS[0])
        if m % 12 not in c["scale"]:
            out.append((layer, t, nm(m), c["name"]))
    print(f"\n{len(S.NOTES)} notes, {len(out)} outside the scale of their chord", out[:10])
    hold = [n for n in S.NOTES if n[2] >= 0.12 and n[0] not in ("shimmer", "ticks", "perc")]
    seen = {}
    for i, a in enumerate(hold):
        for b in hold[i + 1 :]:
            if abs(a[3] - b[3]) == 1:
                lap = min(a[1] + a[2], b[1] + b[2]) - max(a[1], b[1])
                if lap > 0.1:
                    k = (max(a[1], b[1]), *sorted((nm(a[3]), nm(b[3]))))
                    seen.setdefault(k, (round(lap, 2), a[0], b[0]))
    print(f"{len(seen)} semitone pairs sounding together over 0.1 s:")
    for k, v in sorted(seen.items()):
        print("  ", round(k[0], 3), k[1], k[2], v)


main()
