# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.5.5", "scipy==1.18.1"]
# ///
"""SilkCircuit reel score. 120 BPM, 30 bars, 60.000 s, A major / F# minor.

uv run reel/score/score.py            writes reel/out/score.wav
"""

import sys
import wave
import zlib
from functools import cache
from pathlib import Path

import numpy as np
from scipy import fft as sfft
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt

OUT = Path(__file__).resolve().parent.parent / "out" / "score.wav"

# Overall level. The limiter holds the ceiling whatever the target is.
TARGET_LUFS = -14.0
CEILING_DBTP = -1.3

# Layer gains in dB. None mutes a layer. The master is re-levelled to
# TARGET_LUFS afterwards, so these set balance and not loudness.
GAINS = {
    "pad": -1.5,  # detuned silk pads
    "choir": -0.5,  # breathy formant voices holding the chords
    "lead": 0.5,  # the voice that sings the hook
    "arp": -1.5,  # plucked string arpeggio carrying the hook
    "glass": -2.5,  # FM bells
    "ticks": -5.0,  # breakdown glass ticks
    "shimmer": -5.0,  # high thread grains
    "sub": -5.0,
    "bass": -1.5,  # plucked mid bass, an octave over the sub
    "kick": -4.5,
    "clap": 2.0,
    "hats": -4.0,
    "perc": -1.5,  # circuit blips
    "fx": -4.0,  # whooshes, risers, the snap
    "impact": -4.5,  # section hits and app landings
    "plate": -8.0,  # short reverb return
    "hall": -7.0,  # long reverb return
}

# Section rides in dB: (start second, gain).
RIDES = [
    (0, -1.0),  # silk
    (4, 1.0),  # the snap and the stutters
    (6, 0.0),  # palette
    (10, 0.0),  # neovim
    (20, 0.0),  # vibrant
    (22, -1.2),  # soft
    (24, 0.4),  # glow
    (26, -0.2),  # dawn
    (28, -0.3),  # all five
    (30, -0.9),  # everywhere, climbing
    (32, -0.5),
    (34, -0.4),
    (36, -0.4),
    (38, -0.7),
    (40, -0.5),
    (42, 0.0),  # contrast
    (48, 0.8),  # wall
    (54, 1.0),  # lockup
]

# Short breaths before a downbeat: (from, to, dB).
BREATHS = [
    (3.90, 4.0, -14.0),
    (9.94, 10.0, -9.0),
    (19.94, 20.0, -9.0),
    (27.95, 28.0, -6.0),
    (41.94, 42.0, -16.0),
    (47.5, 48.0, -26.0),
    (53.92, 54.0, -10.0),
]

SR = 48000
BPM = 120
SECONDS = 60
BEAT = 60 / BPM
STEP = BEAT / 4
BAR = BEAT * 4
N = SR * SECONDS
PRE = SR * 4  # hidden pre-roll, so bar 1 starts inside an already ringing pad
TL = 4096

# ---------------------------------------------------------------- the notes

# The hook: up a third, up a fifth, then fall by step. It ends on G#, the
# leading tone, every time until 54.0, where it finally lands on A.
HOOK = [73, 76, 83, 81, 80]
HOOK_STEPS = [0, 3, 6, 10, 12]
HOOK_LENS = [3, 3, 4, 2, 4]
ANSWER = [73, 76, 81, 80, 76]
LIFT = [73, 76, 83, 85, 83]

A_MAJOR = {9, 11, 1, 2, 4, 6, 8}
E_MAJOR = {4, 6, 8, 9, 11, 1, 3}
G_MAJOR = {7, 9, 11, 0, 2, 4, 6}
G_DORIAN = {7, 9, 10, 0, 2, 4, 5}


def C(t, dur, name, bass, voicing, hook=None, scale=None):
    return dict(
        t=t, dur=dur, name=name, bass=bass, v=voicing, hook=hook or HOOK, scale=scale or A_MAJOR
    )


CHORDS = [
    # silk
    C(0, 2, "F#m9", 30, [54, 57, 61, 64, 68]),
    C(2, 2, "Dmaj9", 38, [50, 57, 61, 64, 66]),
    C(4, 2, "E6/9", 40, [52, 59, 61, 66, 68]),
    # palette
    C(6, 2, "Bm9", 35, [57, 59, 62, 66, 73]),
    C(8, 1, "C#m7(11)", 37, [56, 59, 64, 66, 73]),
    C(9, 1, "E9sus4", 28, [57, 62, 66, 71, 76]),
    # neovim
    C(10, 2, "F#m9", 30, [54, 57, 61, 64, 68]),
    C(12, 2, "Dmaj9", 38, [50, 57, 61, 64, 66], ANSWER),
    C(14, 2, "Amaj9", 33, [57, 61, 64, 68, 71]),
    C(16, 2, "E6/9", 28, [52, 59, 61, 66, 68], ANSWER),
    C(18, 2, "Bm9", 35, [57, 59, 62, 66, 69], [74, 78, 85, 83, 81]),
    # variants: one color a bar, mostly semitone voice leading
    C(20, 2, "B13", 35, [57, 63, 66, 68, 73], [75, 78, 85, 83, 81], E_MAJOR),
    C(22, 2, "Gmaj9", 31, [55, 59, 62, 66, 69], [71, 74, 81, 79, 78], G_MAJOR),
    C(24, 2, "Gm9", 31, [55, 58, 62, 65, 69], [70, 74, 81, 79, 77], G_DORIAN),
    C(26, 2, "Amaj9 (open)", 45, [64, 68, 73, 76, 83], [85, 88, 95, 93, 92]),
    C(28, 2, "D13#11, stacked fifths", 38, [57, 64, 71, 78, 85]),
    # everywhere: the bass climbs one scale step per landing
    C(30, 2, "F#m9", 30, [54, 57, 61, 64, 68]),
    C(32, 2, "E6/9 over G#", 32, [59, 61, 64, 66, 68], ANSWER),
    C(34, 2, "Amaj9", 33, [57, 61, 64, 68, 71]),
    C(36, 2, "Bm11", 35, [57, 62, 64, 66, 69], [74, 78, 85, 83, 81]),
    C(38, 2, "C#m7(11)", 37, [59, 61, 64, 68, 71], LIFT),
    C(40, 2, "Dmaj9(#11)", 38, [57, 61, 64, 66, 69]),
    # contrast
    C(42, 2, "F#m9", 30, [57, 61, 64, 68]),
    C(44, 2, "Dmaj9", 38, [57, 61, 64, 66]),
    C(46, 1.5, "E9sus4", 28, [57, 62, 66, 71, 76]),
    # wall: two chords a bar, then the cadence home
    C(48, 1, "Dmaj9", 38, [50, 57, 61, 64, 66]),
    C(49, 1, "E6/9", 40, [52, 59, 61, 66, 68]),
    C(50, 1, "F#m9", 30, [54, 57, 61, 64, 68]),
    C(51, 1, "C#m7(11)", 37, [56, 59, 61, 64, 66]),
    C(52, 1, "Dmaj9", 38, [50, 57, 61, 64, 66]),
    C(53, 0.5, "E9sus4", 28, [52, 57, 62, 66, 71]),
    C(53.5, 0.5, "E9", 28, [52, 56, 62, 66, 71]),
    # lockup
    C(54, 6, "Aadd9", 33, [57, 64, 71, 73, 76]),
]

# Landings: the top note climbs the pentatonic with the bass.
LANDINGS = [(30, 73), (32, 76), (34, 81), (36, 83), (38, 85), (40, 88)]

# Lead voice and the harmony under it, per wall bar.
WALL_LEAD = [(48, HOOK), (50, LIFT), (52, HOOK)]
WALL_UNDER = [(48, [69, 73, 78, 76, 76]), (50, [68, 73, 76, 80, 80]), (52, [69, 73, 78, 76, 76])]

NOTES = []  # (layer, start, seconds audible, midi): what the key check reads


def note(layer, t, dur, midi):
    NOTES.append((layer, float(t), float(dur), int(midi)))


# ---------------------------------------------------------------- utilities


def db(x):
    return 10 ** (x / 20)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def smp(t):
    return round(t * SR)


def rng(label):
    return np.random.default_rng(zlib.crc32(label.encode()))


def tline(n):
    return np.arange(n) / SR


def ramp(n):
    """Raised cosine from 0 to 1."""
    return 0.5 - 0.5 * np.cos(np.pi * (np.arange(n) + 0.5) / max(n, 1))


def hold(n, atk, rel):
    e = np.ones(n)
    a, r = min(smp(atk), n), min(smp(rel), n)
    e[:a] *= ramp(a)
    e[n - r :] *= ramp(r)[::-1]
    return e


def shape_fft(x, H):
    n = sfft.next_fast_len(x.shape[-1], real=True)
    f = np.fft.rfftfreq(n, 1 / SR)
    return sfft.irfft(sfft.rfft(x, n) * H(f), n)[..., : x.shape[-1]]


def band(lo=None, hi=None, order=4):
    def H(f):
        f = np.maximum(f, 1e-3)
        h = np.ones_like(f)
        if lo:
            h /= np.sqrt(1 + (lo / f) ** (2 * order))
        if hi:
            h /= np.sqrt(1 + (f / hi) ** (2 * order))
        return h

    return H


def sweep_bp(x, fc, octaves):
    """Bandpass with a moving center: crossfades a bank of fixed filters."""
    lo, hi = float(fc.min()), float(fc.max())
    m = max(2, int(np.ceil(np.log2(hi / lo) * 3)) + 1)
    centers = np.geomspace(lo, hi, m)
    pos = np.log(fc / lo) / np.log(hi / lo) * (m - 1)
    n = sfft.next_fast_len(x.shape[-1], real=True)
    f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1.0)
    X = sfft.rfft(x, n)
    y = np.zeros_like(x)
    for i, c in enumerate(centers):
        w = np.clip(1 - np.abs(pos - i), 0, 1)
        if w.any():
            H = np.exp(-0.5 * (np.log2(f / c) / (octaves / 2)) ** 2)
            y += sfft.irfft(X * H, n)[..., : x.shape[-1]] * w
    return y


class Mix:
    def __init__(self):
        self.bus = {
            k: np.zeros((2, PRE + N), np.float32) for k in GAINS if k not in ("plate", "hall")
        }

    def add(self, name, t, sig, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            a = (pan + 1) * np.pi / 4
            sig = np.stack([sig * np.cos(a), sig * np.sin(a)]) * np.sqrt(2)
        elif pan:
            sig = sig * np.array([[min(1, 1 - pan)], [min(1, 1 + pan)]])
        i = PRE + smp(t)
        j = min(i + sig.shape[1], PRE + N)
        s = max(0, -i)
        if j > i + s:
            self.bus[name][:, i + s : j] += (sig[:, s : j - i] * gain).astype(np.float32)


# ---------------------------------------------------------------- oscillators


def formants(kind):
    if kind == "ah":
        return [(850, 260, 0), (1250, 260, -5), (2850, 520, -14), (3900, 700, -19)]
    return [(390, 200, 0), (800, 220, -10), (2700, 420, -33)]


def formant_gain(f, kind):
    g = np.full_like(f, db(-34), dtype=float)
    for fc, bw, level in formants(kind):
        g += db(level) / (1 + ((f - fc) / (bw / 2 * 1.4)) ** 2)
    return g / (1 + (f / 6500) ** 4)


@cache
def table(kind, m):
    """One cycle with only the harmonics that fit under 17 kHz, so nothing aliases."""
    f = hz(m)
    k = np.arange(1, min(int(17000 / (f * 1.02)), TL // 8) + 1)
    if kind == "dark":
        a = k**-1.25 / (1 + (k * f / 700) ** 2)
    elif kind == "bright":
        a = k**-1.0 / (1 + (k * f / 4600) ** 2)
    elif kind == "reese":
        a = k**-1.0 / (1 + (k * f / 900) ** 3)
    else:
        a = k**-0.75 * formant_gain(k * f, kind)
    ph = rng(f"table{m}").uniform(0, 2 * np.pi, len(k))
    spec = np.zeros(TL // 2 + 1, complex)
    spec[k] = a * np.exp(1j * ph) * TL / 2
    w = np.fft.irfft(spec, TL)
    w /= np.sqrt(np.mean(w**2))
    return np.append(w, w[0]).astype(np.float32)


def look(tables, phase):
    x = (phase % 1.0) * TL
    i = np.minimum(x.astype(np.int32), TL - 1)
    fr = (x - i).astype(np.float32)
    return [T[i] * (1 - fr) + T[i + 1] * fr for T in tables]


def ensemble(label, m, n, kinds, morph, voices, cents, vibrato=0.0):
    """Detuned unison, stereo. morph crossfades the two tables, which is the filter move."""
    r = rng(f"{label}{m}")
    f, t = hz(m), tline(n)
    A, B = table(kinds[0], m), table(kinds[1], m)
    out = np.zeros((2, n), np.float32)
    for v in range(voices):
        x = 2 * v / (voices - 1) - 1
        det = cents * x + r.uniform(-1.2, 1.2)
        rate, dep = r.uniform(0.15, 0.4), r.uniform(1.5, 3.5)
        ph = f * 2 ** (det / 1200) * t + r.uniform()
        ph += (
            f
            * dep
            * 0.000578
            / (2 * np.pi * rate)
            * np.sin(2 * np.pi * rate * t + r.uniform(0, 6.28))
        )
        if vibrato:
            vr = r.uniform(4.7, 5.5)
            grow = np.clip(t / 0.5, 0, 1) ** 2
            ph += (
                grow
                * f
                * vibrato
                * 0.000578
                / (2 * np.pi * vr)
                * np.sin(2 * np.pi * vr * t + r.uniform(0, 6.28))
            )
        a, b = look((A, B), ph)
        s = a * (1 - morph) + b * morph
        s *= 1 + 0.18 * np.sin(2 * np.pi * r.uniform(0.2, 0.6) * t + r.uniform(0, 6.28))
        pan = (1 if v % 2 else -1) * (0.25 + 0.75 * abs(x))
        ang = (pan + 1) * np.pi / 4
        out[0] += (s * np.cos(ang)).astype(np.float32)
        out[1] += (s * np.sin(ang)).astype(np.float32)
    return out / np.sqrt(voices)


# ---------------------------------------------------------------- instruments


def silk(mx, t, dur, voicing, gain, bright=(0.2, 0.4), atk=0.1, rel=0.3, env=None, name="pad"):
    n = smp(dur + rel)
    e = hold(n, atk, rel) if env is None else env(n)
    morph = np.linspace(*bright, n).astype(np.float32)
    sig = np.zeros((2, n), np.float32)
    for i, m in enumerate(voicing):
        w = 1.0 - 0.07 * i
        sig += ensemble(f"silk{t}", m, n, ("dark", "bright"), morph, 6, 8) * w
        note(name, t, dur, m)
    mx.add(name, t, sig * e, gain * 0.075)


def choir(mx, t, dur, voicing, gain, vowel=(0.1, 0.5), atk=0.16, rel=0.35, breath=0.5, env=None):
    n = smp(dur + rel)
    e = hold(n, atk, rel) if env is None else env(n)
    morph = np.linspace(*vowel, n).astype(np.float32)
    sig = np.zeros((2, n))
    for m in voicing:
        sig += ensemble(f"choir{t}", m, n, ("oo", "ah"), morph, 5, 13, vibrato=11)
        note("choir", t, dur, m)
    if breath:
        air = rng(f"breath{t}").standard_normal((2, n))
        air = shape_fft(
            air,
            lambda f: (
                formant_gain(f * 0.8, "ah") * band(900, 9000, 2)(f) + 0.11 * band(4200, 12000, 2)(f)
            ),
        )
        air /= np.sqrt(np.mean(air**2))
        sig += air * breath * 0.55
    mx.add("choir", t, sig * e, gain * 0.075)


@cache
def pluck(m, bright, dec):
    """Silk string: each harmonic decays faster than the one below it."""
    f = hz(m)
    n = smp(min(1.6, dec * 5))
    t = tline(n)
    r = rng(f"pluck{m}")
    out = np.zeros(n)
    for k in range(1, min(22, int(15000 / f)) + 1):
        a = k ** -(1.75 - 1.1 * bright) * (0.6 if k % 2 == 0 else 1.0) / (1 + (k * f / 7000) ** 2)
        tau = dec / (1 + (0.6 - 0.4 * bright) * (k - 1))
        out += (
            a
            * np.sin(2 * np.pi * f * k * np.sqrt(1 + 1.0e-4 * k * k) * t + r.uniform(0, 0.6))
            * np.exp(-t / tau)
        )
    if f * 13 < 20000:
        ping = np.sin(
            2 * np.pi * 4 * f * t + 1.1 * np.exp(-t / 0.012) * np.sin(2 * np.pi * 7 * f * t)
        )
        out += 0.22 * bright * ping * np.exp(-t / 0.022)
    out[: smp(0.0012)] *= ramp(smp(0.0012))
    out *= hold(n, 0, 0.02)
    return out / np.max(np.abs(out))


def damped(y, t, stop):
    """Lift the finger at `stop`, so a falling semitone does not ring against itself."""
    if stop is None:
        return y
    n = y.shape[-1]
    return y * np.exp(-np.maximum(0, tline(n) - (stop - t)) / 0.03)


def clear(m, voicing):
    """Move a note an octave down when it would sit a semitone from a held one."""
    return m - 12 if {m - 1, m + 1} & set(voicing) else m


def arp(mx, t, m, vel, bright, dec, pan, until, echo=1.0, name="arp", stop=None):
    b = round(bright * 10) / 10
    mx.add(name, t, damped(pluck(m, b, dec), t, stop), vel * 0.30, pan)
    note(name, t, min(dec, (stop or until) - t), m)
    for i, g in enumerate((-11, -18, -25)):
        te = t + (i + 1) * 3 * STEP
        if echo and te < until - 0.01:
            mx.add(
                name,
                te,
                pluck(m, max(0.1, round((b - 0.2 * (i + 1)) * 10) / 10), dec),
                vel * 0.30 * db(g) * echo,
                -pan if i % 2 == 0 else pan,
            )


@cache
def bell(m, dec, hard):
    f = hz(m)
    n = smp(min(6.0, dec * 5))
    t = tline(n)
    chans = []
    for side in (0, -1, 1):
        fs = f * 2 ** (side * 2.2 / 1200)
        idx = min(1.3 * hard + 0.3, max(0.0, 19000 / f / 3.5 - 1.4))
        y = np.sin(
            2 * np.pi * fs * t + idx * np.exp(-t / 0.10) * np.sin(2 * np.pi * 3.5 * fs * t)
        ) * np.exp(-t / dec)
        for ratio, a, tau in (
            (2.0, 0.30, dec * 0.45),
            (2.756, 0.16 * hard, 0.10),
            (4.0, 0.14, dec * 0.25),
            (5.404, 0.10 * hard, 0.045),
        ):
            if ratio * f < 16000:
                y += a * np.sin(2 * np.pi * ratio * fs * t + side * 0.4) * np.exp(-t / tau)
        chans.append(y)
    # A steady center under the detuned sides, so the beating never cancels in mono.
    y = np.stack([chans[0] + 0.45 * chans[1], chans[0] + 0.45 * chans[2]]) / 1.3
    a = smp(0.0010)
    y[:, :a] *= ramp(a)
    return y * hold(n, 0, 0.05) / 1.4


def glass(mx, t, m, vel, dec=1.2, hard=0.6, pan=0.0, stop=None):
    mx.add("glass", t, damped(bell(m, dec, hard), t, stop), vel * 0.22, pan)
    note("glass", t, min(dec, stop - t) if stop else dec, m)


def glass_hook(mx, t0, notes, vel, dec, hard, spread=0.3, slow=1, octave=0, end=None):
    """The hook on bells. Each note is damped when a neighbor a semitone away arrives."""
    starts = [t0 + s * STEP * slow for s in HOOK_STEPS]
    for i, (t, m) in enumerate(zip(starts, notes, strict=False)):
        close = i < 4 and abs(notes[i + 1] - m) == 1
        glass(
            mx, t, m + octave, vel, dec, hard, spread * (-1) ** i, starts[i + 1] if close else end
        )


def shimmer(
    mx, t0, t1, density, gain, pitches=(88, 90, 93, 95, 97, 100, 102, 105, 109, 112), curve=None
):
    """Thread dust: hundreds of tiny sine grains on pentatonic pitches."""
    r = rng(f"shimmer{t0}")
    for _ in range(int((t1 - t0) * density)):
        t = r.uniform(t0, t1)
        n = smp(r.uniform(0.06, 0.32))
        m = int(r.choice(pitches))
        g = r.uniform(0.3, 1.0) * (curve(t) if curve else 1.0)
        w = np.hanning(n) * np.sin(2 * np.pi * hz(m) * tline(n))
        mx.add("shimmer", t, w, gain * g * 0.05, r.uniform(-1, 1))
        note("shimmer", max(t, 0), n / SR, m)


def sing(mx, phrase, gain, vowel=0.8, voices=6, width=1.0, tail=0.09, label="lead", decay=None):
    """Additive voice with formants that stay put while the pitch glides."""
    t0 = phrase[0][0]
    t1 = max(t + d for t, d, _ in phrase) + tail
    n = smp(t1 - t0)
    t = tline(n)
    pitch = np.empty(n)
    env = np.zeros(n)
    puff = np.zeros(n)
    for ts, d, m in phrase:
        i = smp(ts - t0)
        pitch[i:] = m
        k = min(smp(d + tail), n - i)
        tt = tline(k)
        e = hold(k, 0.014, tail) * (0.72 + 0.28 * np.exp(-tt / 0.22))
        if decay:
            e *= np.exp(-tt / decay)
        env[i : i + k] = np.maximum(env[i : i + k], e)
        puff[i : i + k] += np.exp(-tt / 0.035) * hold(k, 0.004, 0.01)
        note(label, ts, d, m)
    w = np.hanning(smp(0.045))
    pad = np.pad(pitch, len(w), mode="edge")
    pitch = fftconvolve(pad, w / w.sum(), mode="same")[len(w) : len(w) + n]
    f0 = hz(pitch)
    r = rng(label + str(t0))
    out = np.zeros((2, n))
    kmax = int(9000 / f0.max())
    base = np.cumsum(f0) / SR
    grow = np.clip(t / 0.4, 0, 1)
    amps = []
    for k in range(1, kmax + 1):
        g = formant_gain(k * f0, "ah") * vowel + formant_gain(k * f0, "oo") * (1 - vowel)
        amps.append(k**-0.55 * g)
    level = np.sqrt(sum(a**2 for a in amps))  # every pitch sings at the same level
    amps = [a / level for a in amps]
    for v in range(voices):
        x = 2 * v / max(voices - 1, 1) - 1
        vr = r.uniform(4.9, 5.6)
        ph = base * 2 ** (11 * x / 1200) + r.uniform()
        ph += (
            grow
            * f0
            * 9
            * 0.000578
            / (2 * np.pi * vr)
            * np.sin(2 * np.pi * vr * t + r.uniform(0, 6.28))
        )
        s = np.zeros(n)
        for k, a in enumerate(amps, 1):
            s += a * np.sin(2 * np.pi * k * ph + r.uniform(0, 6.28))
        ang = ((1 if v % 2 else -1) * abs(x) * width + 1) * np.pi / 4
        out += np.stack([s * np.cos(ang), s * np.sin(ang)])
    out /= np.sqrt(np.mean(out**2))
    air = shape_fft(
        r.standard_normal((2, n)), lambda f: formant_gain(f * 0.8, "ah") * band(1200, 10000, 2)(f)
    )
    air /= np.sqrt(np.mean(air**2))
    mx.add("lead", t0, out * env + air * (0.10 * env + 0.35 * puff), gain * 0.16)


def sub(mx, t, dur, m, gain=1.0):
    n = smp(dur)
    ph = 2 * np.pi * hz(m) * tline(n)
    y = np.sin(ph) + 0.30 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    mx.add("sub", t, np.tanh(y * 1.1) * hold(n, 0.006, min(0.03, dur / 3)), gain * 0.34)
    note("sub", t, dur, m)


def bass(mx, t, dur, m, gain=1.0, bright=0.5):
    """Plucked mid bass. Its harmonics are what a laptop speaker plays of the bass line."""
    n = smp(dur + 0.05)
    tt = tline(n)
    out = np.zeros((2, n))
    for side in (0, 1):
        f = hz(m) * 2 ** ((side * 2 - 1) * 4 / 1200)
        for k in range(1, 28):
            tau = 0.55 / (1 + (0.55 - 0.45 * bright) * (k - 1))
            out[side] += (
                np.sin(2 * np.pi * k * f * tt + 0.3 * k)
                / k
                * np.exp(-tt / tau)
                / (1 + (k * f / (900 + 2200 * bright)) ** 2)
            )
    mx.add("bass", t, out * hold(n, 0.003, 0.05), gain * 0.20)
    note("bass", t, dur, m)


KICKS = []


def kick_note(t):
    """The kick's tail rings on the chord's root, or its fifth when the root is out of range."""
    root = next(c["bass"] for c in CHORDS[::-1] if c["t"] <= t + 1e-6)
    while root > 33:
        root = root - 12 if root - 12 >= 28 else root - 5
    return root


@cache
def kick_wave(hard, m):
    n = smp(0.40 if hard else 0.32)
    t = tline(n)
    f = hz(m) + 135 * np.exp(-t / 0.026) + 1500 * np.exp(-t / 0.0028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.17 if hard else 0.12))
    y = np.tanh(y * (3.2 if hard else 1.7)) / np.tanh(3.2 if hard else 1.7)
    click = shape_fft(rng("kick").standard_normal(n), band(3000, 11000)) * np.exp(-t / 0.0016)
    y = y + click * 0.35
    y[:24] *= ramp(24)
    return y * hold(n, 0, 0.06)


def kick(mx, t, vel=1.0, hard=False):
    KICKS.append((t, vel))
    mx.add("kick", t, kick_wave(hard, kick_note(t)), vel * 0.62)
    note("kick", t, 0.15, kick_note(t))


@cache
def clap_wave(soft):
    n = smp(0.24)
    t = tline(n)
    r = rng(f"clap{soft}")
    e = np.exp(-t / (0.030 if soft else 0.055))
    for d in (0.0, 0.009, 0.019):
        i = smp(d)
        e[i:] += 0.9 * np.exp(-t[: n - i] / 0.004)
    mid = shape_fft(r.standard_normal(n), band(1100, 5200, 3))
    air = shape_fft(r.standard_normal((2, n)), band(3500, 11000, 2))
    body = np.sin(2 * np.pi * 208 * t) * np.exp(-t / 0.035) * (0.2 if soft else 0.5)
    y = (mid + air * 0.7) * e * 0.35 + body
    y[:, :30] *= ramp(30)
    return y * hold(n, 0, 0.05)


def clap(mx, t, vel=1.0, soft=False):
    mx.add("clap", t, clap_wave(soft), vel * 0.42)


@cache
def hat_wave(v, tau):
    n = smp(tau * 6)
    t = tline(n)
    r = rng(f"hat{v}{tau}")
    y = shape_fft(r.standard_normal((2, n)), band(7200, 15000, 3))
    y = y * 0.6 + y.mean(0) * 0.6
    for f in r.uniform(7600, 12800, 4):  # a trace of metal, different on each step
        y = y + 0.04 * np.sin(2 * np.pi * f * t + r.uniform(0, 6))
    y = y * np.exp(-t / tau)
    y[:, :24] *= ramp(24)
    return y * hold(n, 0, 0.004)


def hat(mx, t, vel, open_=False, pan=0.1):
    mx.add("hats", t, hat_wave(round(t / STEP) % 4, 0.085 if open_ else 0.022), vel * 0.5, pan)


def blip(mx, t, m, vel, pan):
    n = smp(0.05)
    tt = tline(n)
    f = hz(m)
    y = np.sin(
        2 * np.pi * f * tt + 1.6 * np.exp(-tt / 0.008) * np.sin(2 * np.pi * 2 * f * tt)
    ) * np.exp(-tt / 0.011)
    y[:30] *= ramp(30)
    mx.add("perc", t, y * hold(n, 0, 0.01), vel * 0.4, pan)
    note("perc", t, 0.03, m)


def whoosh(mx, land, dur, gain, side):
    """Letters in flight: fluttering air that rises and stops dead on the landing."""
    n = smp(dur)
    x = np.linspace(0, 1, n)
    r = rng(f"whoosh{land}")
    fl = np.interp(
        np.arange(n),
        np.arange(0, n + 600, 600),
        r.uniform(0.25, 1, len(np.arange(0, n + 600, 600))),
    )
    fc = 500 * (9000 / 500) ** (x**1.3)
    y = sweep_bp(r.standard_normal((2, n)), fc, 1.5)
    y *= x**2.4 * fl * hold(n, 0.02, 0.085)
    pan = side * (1 - 2 * x) * 0.75
    y *= np.stack([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.41
    mx.add("fx", land - dur, y, gain * 0.75)


def riser(mx, t0, t1, gain, top=9000, voicing=None):
    n = smp(t1 - t0)
    x = np.linspace(0, 1, n)
    fc = 350 * (top / 350) ** (x**1.2)
    y = sweep_bp(rng(f"riser{t0}").standard_normal((2, n)), fc, 1.2) * x**2 * hold(n, 0.05, 0.015)
    mx.add("fx", t0, y, gain * 0.7)
    if voicing:
        # Tremolo that doubles its rate each third: 8ths, 16ths, 32nds.
        beats = x * (t1 - t0) / BEAT
        rate = np.select([x < 1 / 3, x < 2 / 3], [2.0, 4.0], 8.0)
        trem = 0.35 + 0.65 * (0.5 + 0.5 * np.cos(2 * np.pi * (beats * rate % 1.0))) ** 1.5
        sig = np.zeros((2, n))
        for m in voicing:
            sig += ensemble(
                f"rise{t0}", m, n, ("dark", "bright"), (x**1.5).astype(np.float32), 6, 14
            )
            note("fx", t0, t1 - t0, m)
        mx.add("fx", t0, sig * trem * x**1.6 * hold(n, 0.05, 0.015), gain * 0.10)


@cache
def crash_wave(tau):
    n = smp(tau * 5)
    t = tline(n)
    y = shape_fft(rng(f"crash{tau}").standard_normal((2, n)), band(3800, 12500, 2))
    y *= 0.75 * np.exp(-t / (tau * 0.22)) + 0.25 * np.exp(-t / tau)
    y[:, :24] *= ramp(24)
    return y * hold(n, 0, 0.05)


def impact(mx, t, size=1.0, crash=0.6, root=30):
    n = smp(0.5 + 0.9 * size)
    tt = tline(n)
    f = hz(root) + 70 * np.exp(-tt / 0.05) + 1200 * np.exp(-tt / 0.003)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (0.14 + 0.22 * size))
    y[:24] *= ramp(24)
    mx.add("impact", t, y * hold(n, 0, 0.1), size * 0.55)
    if crash:
        mx.add("impact", t, crash_wave(round(0.25 + 0.45 * size, 2)), crash * 0.30)


def landing(mx, t, m, voicing, size):
    """An app clicks into place: a dry tick, a glass note, the chord under it."""
    n = smp(0.05)
    tt = tline(n)
    r = rng(f"land{t}")
    y = shape_fft(r.standard_normal((2, n)), band(1800, 9000, 2)) * np.exp(-tt / 0.006)
    y += np.sin(2 * np.pi * (240 * tt + 6 * (1 - np.exp(-tt / 0.004)))) * np.exp(-tt / 0.02) * 0.8
    y[:, :20] *= ramp(20)
    mx.add("impact", t, y * hold(n, 0, 0.01), 0.45 * size)
    glass(mx, t, m, 1.1 * size, 0.7, 0.8)
    glass(mx, t, m + 12, 0.35 * size, 0.7, 0.5)
    for i, v in enumerate(voicing):
        v = clear(v + 12, voicing) if v < 62 else v
        mx.add("arp", t, pluck(v, 0.8, 0.5), 0.15 * size, -0.7 + 1.4 * i / (len(voicing) - 1))
        note("arp", t, 0.5, v)


def snap(mx, t):
    """Silk to circuit: a crack, a zap that dives, then shards at 45 degrees."""
    n = smp(0.16)
    tt = tline(n)
    r = rng("snap")
    crack = shape_fft(r.standard_normal((2, n)), band(1800, 9000, 2)) * (
        np.exp(-tt / 0.0040) + 0.12 * np.exp(-tt / 0.03)
    )
    f = 260 + 7200 * np.exp(-tt / 0.0095)
    ph = 2 * np.pi * np.cumsum(f) / SR
    zap = np.sin(ph + 0.9 * np.exp(-tt / 0.02) * np.sin(ph * 0.5)) * np.exp(-tt / 0.032)
    y = crack * 0.50 + zap * 0.65
    y[:, :12] *= ramp(12)
    mx.add("fx", t, y * hold(n, 0, 0.02), 1.0)
    impact(mx, t, 0.45, 0.35, root=40)
    for i, m in enumerate((100, 97, 95, 92, 90, 88, 85, 83)):
        blip(mx, t + 0.03125 * (i + 1), m, 1.1 * 0.88**i, (-0.9 if i % 2 else 0.9))


# ---------------------------------------------------------------- arrangement

FILL = [None, 2, 4, None, 1, 3, None, 4, 2, 3, None, 1, None, 4, 2, 3]


def arp_bar(
    mx,
    c,
    vel=1.0,
    bright=0.6,
    octave=0,
    dec=0.28,
    fill=0.5,
    steps=16,
    echo=1.0,
    until=None,
    width=0.6,
):
    """Sixteenths. The accents are the hook, the fill is the chord underneath."""
    end = until or c["t"] + BAR
    for s in range(steps):
        t = c["t"] + s * STEP
        if s in HOOK_STEPS:
            i = HOOK_STEPS.index(s)
            m = c["hook"][i] + octave
            close = i < 4 and abs(c["hook"][i + 1] - c["hook"][i]) == 1
            arp(
                mx,
                t,
                m,
                vel,
                bright,
                dec * 1.5,
                0.22 * (-1) ** i,
                end,
                echo,
                stop=c["t"] + HOOK_STEPS[i + 1] * STEP if close else None,
            )
        elif fill:
            v = c["v"]
            m = v[FILL[s] % len(v)] + (12 if octave > 0 else 0)
            arp(
                mx,
                t,
                m,
                vel * fill * (0.75 if s % 2 else 1.0),
                bright - 0.2,
                dec,
                width * (1 if s % 4 < 2 else -1),
                end,
                0,
            )


def bass_bar(mx, c, pattern, gain=1.0, mid=1.0, bright=0.5):
    for s, ln, up in pattern:
        t = c["t"] + s * STEP
        m = c["bass"] + up
        sub(mx, t, ln * STEP * 0.96, m if m < 42 else m - 12, gain)
        if mid:
            bass(mx, t, ln * STEP * 0.8, m + 12 if m < 36 else m, gain * mid, bright)


GROOVE_A = [(0, 5, 0), (6, 3, 0), (10, 3, 0), (14, 2, 7)]
GROOVE_B = [(0, 3, 0), (3, 3, 0), (6, 4, 0), (10, 2, 12), (12, 4, 0)]


def drums(
    mx,
    t,
    kicks,
    claps=(4, 12),
    hats=1.0,
    sixteenths=0.45,
    open_=(),
    soft=False,
    hard=False,
    level=1.0,
    ghosts=(),
):
    for s in kicks:
        s, v = s if isinstance(s, tuple) else (s, 1.0)
        kick(mx, t + s * STEP, v * level, hard)
    for s in claps:
        clap(mx, t + s * STEP, level, soft)
    for s in ghosts:
        clap(mx, t + s * STEP, 0.22 * level, True)
    for s in range(16):
        if s in open_:
            hat(mx, t + s * STEP, hats * 0.75, True, -0.15)
        elif s % 2 == 0 and hats:
            hat(mx, t + s * STEP, hats * (0.95 if s % 4 == 2 else 0.6))
        elif sixteenths and hats:
            hat(mx, t + s * STEP, hats * sixteenths, pan=-0.3)


def circuit(mx, c, density, vel=0.7):
    r = rng(f"circuit{c['t']}")
    pcs = [m + 24 for m in c["v"][1:]]
    for s in (3, 7, 9, 11, 14, 15):
        if r.uniform() < density:
            pan = r.choice([-0.85, 0.85])
            m = int(r.choice(pcs))
            blip(mx, c["t"] + s * STEP, m, vel, pan)
            if r.uniform() < 0.4:
                blip(mx, c["t"] + (s + 0.5) * STEP, m, vel * 0.6, -pan)


def at(t):
    return next(c for c in CHORDS if c["t"] == t)


def compose(mx):
    # ---- silk, 0 to 6
    c = at(0)
    silk(mx, -3.0, 5.0, c["v"], 1.0, (0.20, 0.45), 1.2, 0.7)
    choir(mx, -3.0, 5.0, c["v"][1:], 0.8, (0.0, 0.25), 1.2, 0.7, 0.8)
    c = at(2)
    silk(mx, 2, 2, c["v"], 1.0, (0.45, 0.75), 0.45, 0.12)
    choir(mx, 2, 2, c["v"][1:], 0.85, (0.2, 0.5), 0.45, 0.12, 0.8)
    sub(mx, -2.0, 4.0, 30, 0.42)
    sub(mx, 2.0, 1.9, 38, 0.42)
    shimmer(mx, -0.3, 3.9, 34, 1.0)
    # The hook at half speed: it takes exactly the four seconds of silk.
    glass_hook(mx, 0, HOOK, 1.05, 1.5, 0.45, 0.25, 2, end=4)
    glass_hook(mx, 0, HOOK, 0.18, 0.9, 0.3, -0.4, 2, 12, end=4)

    snap(mx, 4.0)
    c = at(4)
    silk(mx, 4, 2, c["v"], 1.25, (0.75, 0.35), 0.003, 0.05)
    choir(mx, 4, 2, c["v"][1:], 0.9, (0.6, 0.3), 0.003, 0.05, 0.5)
    r = rng("stutter")
    for s, m in (
        (0, 73),
        (3, 76),
        (4, 76),
        (6, 83),
        (6.5, 83),
        (7, 83),
        (7.5, 83),
        (10, 81),
        (11, 81),
        (12, 80),
        (13, 80),
        (13.5, 80),
        (14, 80),
        (14.5, 80),
        (15, 80),
        (15.5, 80),
    ):
        arp(
            mx,
            4 + s * STEP,
            m,
            1.2 if s in HOOK_STEPS else 0.7,
            0.9,
            0.11,
            float(r.choice([-0.8, 0.8])) if s not in HOOK_STEPS else 0,
            6,
            0,
        )
    for s in (0, 6, 10):
        sub(mx, 4 + s * STEP, 0.16, 28, 0.8)
    for s in range(2, 16, 2):
        hat(mx, 4 + s * STEP, 0.35)
    circuit(mx, c, 0.9, 0.6)

    # ---- palette, 6 to 10: a role lights per beat, two eighths each
    line = [66, 69, 71, 73, 76, 78, 81, 83]
    c1, c2, c3 = at(6), at(8), at(9)
    silk(mx, 6, 2, c1["v"], 0.85, (0.2, 0.5), 0.12, 0.25)
    silk(mx, 8, 1, c2["v"], 0.95, (0.5, 0.65), 0.05, 0.15)
    silk(mx, 9, 1, c3["v"], 1.0, (0.65, 0.9), 0.05, 0.03)
    choir(mx, 6, 2, c1["v"][2:], 0.7, (0.2, 0.4), 0.2, 0.25, 0.5)
    choir(mx, 8, 1, c2["v"][2:], 0.8, (0.4, 0.6), 0.08, 0.15, 0.5)
    choir(mx, 9, 1, c3["v"][2:], 0.9, (0.6, 0.9), 0.08, 0.03, 0.5)
    for i, m in enumerate(line):
        t = 6 + i * BEAT
        pan = -0.7 + 1.4 * i / 7
        v = 0.75 + 0.05 * i
        glass(mx, t, m, v, 0.9, 0.7, pan * 0.5)
        arp(mx, t, m, 0.8 * v, 0.7, 0.3, pan, 10, 1.0)
        arp(mx, t + 2 * STEP, m + 12, 0.55 * v, 0.6, 0.2, -pan, 10, 0.6)
        blip(mx, t, m + 24, 0.55, pan)
        if i >= 4:
            under = (c2 if i < 6 else c3)["v"]
            arp(mx, t + STEP, under[2], 0.35, 0.5, 0.15, -0.5, 10, 0)
            arp(mx, t + 3 * STEP, under[3], 0.4, 0.5, 0.15, 0.5, 10, 0)
    for i, s in enumerate((0, 4, 8, 12, 14)):
        kick(mx, 8 + s * STEP, 0.40 + 0.06 * i)
    for t0, m, d in ((6, 35, 1.9), (8, 37, 0.95), (9, 28, 0.9)):
        sub(mx, t0, d, m, 0.62)
    for s in range(16):
        hat(mx, 8 + s * STEP, 0.15 + 0.4 * s / 15)
    for i in range(4):
        clap(mx, 9.5 + i * STEP, 0.18 + 0.12 * i, True)
    riser(mx, 8.0, 9.97, 0.55)

    # ---- neovim, 10 to 20
    impact(mx, 10, 0.9, 0.8)
    two_step = [[0, (6, 0.55), 10], [0, (3, 0.5), 10]]
    for i, t in enumerate((10, 12, 14, 16, 18)):
        c = at(t)
        silk(mx, t, 2, c["v"], 0.8, (0.35 + 0.05 * i, 0.5 + 0.05 * i), 0.03, 0.14)
        choir(mx, t, 2, c["v"][2:], 0.55, (0.2, 0.55), 0.12, 0.16, 0.5)
        arp_bar(mx, c, 0.95, 0.55 + 0.04 * i)
        bass_bar(mx, c, GROOVE_A if i % 2 == 0 else GROOVE_B, 0.95, 0.9, 0.35 + 0.05 * i)
        drums(
            mx,
            t,
            two_step[i % 2],
            open_=(14,) if i % 2 else (6,),
            hats=0.8 + 0.05 * i,
            ghosts=(7, 15) if i > 1 else (),
        )
        circuit(mx, c, 0.35 + 0.08 * i)
        if i >= 2:
            glass(mx, t, c["hook"][0] + 12, 0.35, 0.9, 0.6, stop=t + 6 * STEP)
            glass(mx, t + 6 * STEP, c["hook"][2], 0.40, 0.9, 0.6, stop=t + 10 * STEP)
    for i in range(8):
        clap(mx, 19.5 + i * STEP / 2, 0.12 + 0.07 * i, True)
    whoosh(mx, 20, 0.5, 0.5, -1)

    # ---- variants, 20 to 30
    c = at(20)  # vibrant: hot
    impact(mx, 20, 0.85, 0.9, 35)
    silk(mx, 20, 2, c["v"], 1.35, (0.95, 0.75), 0.004, 0.05)
    choir(mx, 20, 2, c["v"][2:], 0.7, (0.7, 0.9), 0.02, 0.05, 0.3)
    arp_bar(mx, c, 1.05, 0.9, until=22)
    landing(mx, 20, 87, c["v"], 0.8)
    bass_bar(mx, c, GROOVE_B, 1.0, 1.15, 0.8)
    drums(mx, 20, [0, 4, 8, 12, (14, 0.6)], open_=(2, 6, 10, 14), hats=1.0, ghosts=(7, 15))
    circuit(mx, c, 0.8)

    c = at(22)  # soft: pastel, half the drums
    impact(mx, 22, 0.30, 0.22, 31)
    silk(mx, 22, 2, c["v"], 0.85, (0.10, 0.25), 0.010, 0.05)
    choir(mx, 22, 2, c["v"], 1.0, (0.0, 0.25), 0.012, 0.05, 0.9)
    glass_hook(mx, 22, c["hook"], 0.75, 0.55, 0.3, 0.3, octave=12, end=24)
    for m, s in zip(c["hook"], HOOK_STEPS, strict=False):
        arp(mx, 22 + s * STEP, m, 0.45, 0.3, 0.35, 0, 24, 0.8)
    landing(mx, 22, 83, c["v"], 0.6)
    sub(mx, 22, 1.8, 31, 0.6)
    kick(mx, 22, 0.55)
    kick(mx, 22 + 10 * STEP, 0.4)
    clap(mx, 22 + 12 * STEP, 0.45, True)
    for s in (2, 6, 10, 14):
        hat(mx, 22 + s * STEP, 0.30)
    shimmer(mx, 22, 23.8, 26, 0.9, (86, 90, 93, 95, 98, 102))

    c = at(24)  # glow: hardest, near black
    impact(mx, 24, 1.0, 0.7, 31)
    silk(mx, 24, 2, c["v"][:4], 1.5, (0.25, 0.7), 0.004, 0.05)
    n = smp(2.0)
    reese = np.zeros((2, n))
    for m, g in ((43, 1.0), (50, 0.5)):
        reese += (
            ensemble(
                "glow", m, n, ("dark", "reese"), np.linspace(0.3, 1, n).astype(np.float32), 5, 16
            )
            * g
        )
        note("bass", 24, 2, m)
    mx.add("bass", 24, np.tanh(reese * 1.3) * hold(n, 0.004, 0.02), 0.24)
    for m, s in zip(c["hook"], HOOK_STEPS, strict=False):
        arp(mx, 24 + s * STEP, m - 12, 1.25, 1.0, 0.24, 0, 26, 0.7)
        arp(mx, 24 + s * STEP, m, 0.8, 1.0, 0.18, 0.5 * (-1) ** s, 26, 0)
    landing(mx, 24, 86, [58, 62, 65, 74], 0.8)
    bass_bar(
        mx, c, [(0, 3, 0), (3, 3, 0), (6, 2, 0), (8, 2, 0), (10, 4, 0), (14, 2, 0)], 1.1, 0.7, 0.9
    )
    drums(
        mx,
        24,
        [0, 3, 6, 10, (14, 0.7), (15, 0.7)],
        claps=(8,),
        hats=0.7,
        sixteenths=0.7,
        hard=True,
        level=1.05,
    )
    for s in (8.5, 9, 9.5, 15, 15.5):
        clap(mx, 24 + s * STEP, 0.25, True)
    circuit(mx, c, 1.0, 0.95)

    c = at(26)  # dawn: sunlight, no sub
    impact(mx, 26, 0.0, 0.9, 45)
    silk(mx, 26, 2, c["v"], 0.95, (0.9, 0.6), 0.004, 0.05)
    choir(mx, 26, 2, c["v"][:4], 1.0, (0.8, 1.0), 0.010, 0.05, 0.9)
    arp_bar(mx, dict(c, hook=[m - 12 for m in c["hook"]]), 0.7, 0.7, fill=0.45, until=28)
    glass_hook(mx, 26, c["hook"], 0.7, 0.8, 0.5, 0.35, end=28)
    landing(mx, 26, 88, c["v"], 1.0)
    bass(mx, 26, 0.9, 45, 0.5, 0.6)
    bass(mx, 27, 0.9, 52, 0.4, 0.6)
    for s in range(0, 16, 2):
        hat(mx, 26 + s * STEP, 0.55 if s % 4 else 0.35, s % 4 == 2)
    clap(mx, 26 + 4 * STEP, 0.5, True)
    clap(mx, 26 + 12 * STEP, 0.5, True)
    shimmer(mx, 26, 27.8, 40, 1.2, (93, 95, 97, 100, 102, 104))

    c = at(28)  # all five, stacked in fifths
    impact(mx, 28, 1.0, 1.0, 38)
    silk(mx, 28, 2, [50] + c["v"], 1.15, (0.8, 0.9), 0.004, 0.10)
    choir(mx, 28, 2, c["v"][2:], 0.95, (0.5, 1.0), 0.012, 0.10, 0.5)
    arp_bar(mx, dict(c, v=[57, 64, 66, 71, 73]), 1.0, 0.85, until=30)
    for i, m in enumerate((62, 69, 76, 83, 90)):
        glass(mx, 28, m, 0.55, 1.0, 0.7, -0.8 + 0.4 * i)
        glass(mx, 29.375 + i * STEP, m, 0.45 + 0.1 * i, 0.4, 0.8, -0.8 + 0.4 * i)
    bass_bar(mx, c, GROOVE_B, 1.0, 1.1, 0.75)
    drums(mx, 28, [0, 4, 8, 12, (14, 0.6)], open_=(2, 6, 10), hats=1.0, ghosts=(7, 11, 15))
    circuit(mx, c, 1.0)

    # ---- everywhere, 30 to 42
    for i, (t, top) in enumerate(LANDINGS):
        c = at(t)
        e = i / 5
        whoosh(mx, t, 0.62, 0.75 + 0.25 * e, 1 if i % 2 else -1)
        landing(mx, t, top, c["v"], 1.0 + 0.15 * e)
        impact(mx, t, 0.55 + 0.35 * e, 0.45 + 0.3 * e, c["bass"])
        silk(mx, t, 2, c["v"], 0.8 + 0.35 * e, (0.45 + 0.4 * e, 0.6 + 0.4 * e), 0.02, 0.12)
        choir(mx, t, 2, c["v"][1:], 0.45 + 0.4 * e, (0.3 + 0.4 * e, 0.6 + 0.4 * e), 0.05, 0.14, 0.4)
        arp_bar(mx, c, 0.9 + 0.1 * e, 0.6 + 0.3 * e)
        if i >= 3:
            glass_hook(mx, t, c["hook"], 0.28 + 0.12 * (i - 3), 0.6, 0.6, 0.4, octave=12, end=t + 2)
        bass_bar(mx, c, GROOVE_B if i % 2 else GROOVE_A, 0.95, 0.9 + 0.2 * e, 0.4 + 0.4 * e)
        # The kick steps out on the last beat: that is when the letters fly.
        kicks = (
            [0, (6, 0.6), 10]
            if i < 2
            else [0, 4, (6, 0.5), 10]
            if i < 4
            else [0, 4, 8, (10, 0.6), 12]
        )
        drums(
            mx,
            t,
            kicks,
            open_=((6,), (6, 14), (2, 6, 10, 14))[i // 2],
            hats=0.75 + 0.25 * e,
            sixteenths=0.4 + 0.2 * e,
            ghosts=(7, 15) if i > 1 else (15,),
        )
        circuit(mx, c, 0.4 + 0.5 * e)
    for i in range(16):
        clap(mx, 41 + i * STEP / 2, 0.08 + 0.035 * i, True)
    riser(mx, 40.0, 41.96, 0.45)

    # ---- contrast, 42 to 48: glass and air
    c = at(42)
    silk(mx, 42, 2, c["v"], 0.55, (0.15, 0.08), 0.03, 0.5)
    choir(mx, 42, 2, c["v"][1:], 0.5, (0.1, 0.0), 0.05, 0.5, 1.0)
    glass(mx, 42, 61, 0.5, 1.6, 0.3)
    glass(mx, 42, 85, 0.6, 1.4, 0.9, -0.3)
    glass(mx, 42, 97, 0.4, 0.9, 0.9, 0.3)
    c = at(44)
    silk(mx, 44, 2, c["v"], 0.5, (0.08, 0.15), 0.3, 0.4)
    choir(mx, 44, 2, c["v"][1:], 0.5, (0.0, 0.15), 0.3, 0.4, 1.0)
    glass_hook(mx, 42, HOOK, 0.62, 1.2, 0.25, 0.2, 2)
    r = rng("ticks")
    grid = [97, 102, 105, 100, 104, 109, 97, 107]
    for i in range(int(5.5 / (STEP / 2))):
        t = 42 + i * STEP / 2
        lit = min(1.0, 0.35 + i / 60)
        if i % 4 and r.uniform() > lit:
            continue
        m = grid[(i * 5 + i // 8) % 8] - (12 if r.uniform() < 0.3 else 0)
        n = smp(0.045)
        tt = tline(n)
        y = np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt / 0.009) + 0.3 * np.sin(
            2 * np.pi * 2.756 * hz(m) * tt
        ) * np.exp(-tt / 0.003)
        y[:24] *= ramp(24)
        v = (1.0 if i % 4 == 0 else 0.55) * r.uniform(0.75, 1.0)
        mx.add("ticks", t, y * hold(n, 0, 0.01), v * 0.35, float(r.uniform(-0.95, 0.95)))
        note("ticks", t, 0.02, m)
    c = at(46)
    silk(mx, 46, 1.48, c["v"], 0.6, (0.15, 0.7), 0.2, 0.015)
    choir(mx, 46, 1.48, c["v"][1:], 0.55, (0.1, 0.8), 0.2, 0.015, 0.8)
    riser(mx, 45.75, 47.5, 0.8, 10000, [64, 69, 71, 76])
    shimmer(mx, 42, 47.4, 12, 0.7)

    # ---- wall, 48 to 54: the hook in full
    impact(mx, 48, 1.25, 1.2, 26)
    impact(mx, 50, 0.6, 0.6, 30)
    impact(mx, 52, 0.6, 0.6, 38)
    for bar in (WALL_LEAD, WALL_UNDER):
        lead = bar is WALL_LEAD
        phrase = [
            (t + s * STEP, ln * STEP, m)
            for t, ms in bar
            for m, s, ln in zip(ms, HOOK_STEPS, HOOK_LENS, strict=False)
        ]
        if lead:
            phrase.append((54, 0.9, 81))
            sing(mx, phrase[:-1], 1.0, 0.85, 7)
        else:
            sing(mx, phrase, 0.55, 0.5, 5, label="under")
    for t, ms in WALL_LEAD:
        glass_hook(mx, t, ms, 0.65, 0.8, 0.7, 0.3, octave=12, end=t + 2)
        glass_hook(mx, t, ms, 0.55, 0.8, 0.6, 0.0, end=t + 2)
    for c in CHORDS:
        t = c["t"]
        if not 48 <= t < 54:
            continue
        d = c["dur"]
        silk(mx, t, d, c["v"], 1.25, (0.75, 1.0), 0.006 if t == 48 else 0.02, 0.08)
        choir(mx, t, d, c["v"][1:], 0.95, (0.7, 1.0), 0.01 if t == 48 else 0.05, 0.10, 0.4)
        steps = int(d / STEP)
        for s in range(steps):
            v = c["v"]
            k = round((t - 48) / STEP) + s
            arp(
                mx,
                t + s * STEP,
                clear(v[FILL[k % 16] or 0] + 12, v),
                0.5 if s % 2 else 0.65,
                0.8,
                0.2,
                0.75 * (1 if k % 4 < 2 else -1),
                t + d,
                0,
            )
        lo = c["bass"]
        for s in range(0, steps, 2):
            hit = s % 8 in (0, 6)
            sub(mx, t + s * STEP, 2 * STEP * 0.95, lo if lo < 40 else lo - 12, 1.0)
            bass(
                mx, t + s * STEP, STEP * 1.7, lo + 12 if lo < 36 else lo, 1.0 if hit else 0.75, 0.75
            )
    for t in (48, 50, 52):
        last = t == 52
        drums(
            mx,
            t,
            [0, 4, 8, 12] if not last else [0, 4, 8, (12, 0.9), (14, 0.7)],
            open_=(2, 6, 10, 14),
            hats=1.0,
            sixteenths=0.65,
            ghosts=(7, 11, 15),
            level=1.0,
        )
    for i in range(8):
        clap(mx, 53.5 + i * STEP / 2, 0.15 + 0.07 * i, True)
    whoosh(mx, 54, 0.6, 0.7, 1)

    # ---- lockup, 54 to 60: home
    c = at(54)
    impact(mx, 54, 1.3, 0.7, 33)
    kick(mx, 54, 0.9)
    silk(
        mx,
        54,
        5.0,
        [45, 52] + c["v"],
        1.25,
        (0.9, 0.0),
        env=lambda n: (
            (0.45 * np.exp(-tline(n) / 0.5) + 0.55 * np.exp(-tline(n) / 2.4)) * hold(n, 0.004, 1.2)
        ),
        rel=0.5,
    )
    choir(
        mx,
        54,
        5.0,
        c["v"],
        1.0,
        (0.9, 0.0),
        breath=0.5,
        env=lambda n: (
            (0.4 * np.exp(-tline(n) / 0.6) + 0.6 * np.exp(-tline(n) / 2.2)) * hold(n, 0.008, 1.2)
        ),
        rel=0.5,
    )
    sing(mx, [(54, 3.6, 81)], 0.75, 0.7, 6, tail=0.8, label="home", decay=1.5)
    for m, v, d, p in (
        (81, 1.0, 3.0, 0),
        (69, 0.6, 3.2, 0),
        (88, 0.55, 2.6, 0.4),
        (85, 0.5, 2.8, -0.4),
        (95, 0.22, 1.8, 0.6),
        (93, 0.3, 2.0, -0.6),
    ):
        glass(mx, 54, m, v, d, 0.6, p)
    landing(mx, 54, 76, c["v"], 0.6)
    n = smp(3.2)
    tt = tline(n)
    boom = np.sin(2 * np.pi * hz(33) * tt) + 0.25 * np.sin(2 * np.pi * hz(45) * tt)
    mx.add("sub", 54, boom * np.exp(-tt / 0.95) * hold(n, 0.006, 0.6), 0.32)
    note("sub", 54, 1.5, 33)
    shimmer(mx, 54.1, 58.2, 30, 0.9, (88, 93, 95, 97, 100, 105), lambda t: np.exp(-(t - 54) / 1.6))


# ---------------------------------------------------------------- mixing


def curve(points_db, smooth):
    """Piecewise-constant dB levels over the whole buffer, smoothed."""
    g = np.zeros(PRE + N)
    for (t, v), nxt in zip(points_db, [*points_db[1:], (SECONDS, 0)], strict=False):
        g[PRE + smp(t) if t > 0 else 0 : PRE + smp(nxt[0])] = v
    k = smp(smooth)
    c = np.cumsum(np.pad(g, (k, 0), mode="edge"))
    return db((c[k:] - c[:-k]) / k)


def duck_curve(depth, release):
    g = np.zeros(PRE + N)
    a, h, r = smp(0.004), smp(0.018), smp(release)
    shape = np.concatenate([ramp(a), np.ones(h), ramp(r)[::-1]])
    for t, v in KICKS:
        i = PRE + smp(t) - a
        j = min(i + len(shape), len(g))
        g[i:j] = np.maximum(g[i:j], shape[: j - i] * min(1.0, v))
    return (1 - depth * g).astype(np.float32)


def gate_curve(t0, pattern, floor=0.06):
    """32nd-note chopper with 2 ms edges."""
    g = np.ones(PRE + N)
    k = smp(STEP / 2)
    i = PRE + smp(t0)
    for j, ch in enumerate(pattern):
        g[i + j * k : i + (j + 1) * k] = 1.0 if ch == "1" else floor
    w = np.hanning(smp(0.004))
    a, b = i, i + len(pattern) * k + len(w)
    seg = np.pad(g[a:b], len(w), mode="edge")
    g[a:b] = np.convolve(seg, w / w.sum(), mode="same")[len(w) : -len(w)]
    return g


def breaths():
    g = np.ones(PRE + N)
    for t0, t1, level in BREATHS:
        i, j = PRE + smp(t0), PRE + smp(t1)
        dn, up = smp(min(0.03, (t1 - t0) / 3)), smp(0.003)
        e = np.full(j - i, db(level))
        e[:dn] = 1 - (1 - db(level)) * ramp(dn)
        e[-up:] = db(level) + (1 - db(level)) * ramp(up)
        g[i:j] *= e
    return g


def impulse(label, secs, rt, predelay, build):
    """Reverb tail: stereo noise whose bands decay at their own rate."""
    n = smp(secs)
    t = tline(n)
    x = rng(label).standard_normal((2, n))
    edges = [None, 500, 1800, 5000, None]
    h = np.zeros((2, n))
    for i, r60 in enumerate(rt):
        h += shape_fft(x, band(edges[i], edges[i + 1], 3)) * np.exp(-6.91 * t / r60)
    b = smp(build)
    h[:, :b] *= ramp(b)
    h *= hold(n, 0, 0.1)
    h = np.pad(h, ((0, 0), (smp(predelay), 0)))
    return h / np.sqrt(np.sum(h**2, axis=1, keepdims=True))


SEND_PLATE = {
    "arp": 0.5,
    "clap": 0.55,
    "perc": 0.6,
    "glass": 0.4,
    "impact": 0.25,
    "lead": 0.5,
    "hats": 0.12,
    "ticks": 0.6,
    "fx": 0.2,
}
# Sends are linear, taken after the layer gain, so a muted layer leaves no tail.
SEND_HALL = {
    "pad": 0.35,
    "choir": 0.7,
    "glass": 0.8,
    "lead": 0.6,
    "shimmer": 1.2,
    "ticks": 0.7,
    "arp": 0.25,
    "fx": 0.2,
    "impact": 0.12,
}


def k_weight(x):
    a = sosfilt(
        [
            [
                1.53512485958697,
                -2.69169618940638,
                1.19839281085285,
                1.0,
                -1.69065929318241,
                0.73248077421585,
            ]
        ],
        x,
    )
    return sosfilt([[1.0, -2.0, 1.0, 1.0, -1.99004745483398, 0.99007225036621]], a)


def lufs(x):
    """BS.1770 integrated loudness, gated."""
    y = np.cumsum(np.pad(k_weight(x) ** 2, ((0, 0), (1, 0))), axis=1)
    w, h = smp(0.4), smp(0.1)
    s = np.arange(0, x.shape[1] - w + 1, h)
    p = ((y[:, s + w] - y[:, s]) / w).sum(0)

    def L(v):
        return -0.691 + 10 * np.log10(np.maximum(v, 1e-12))

    p = p[L(p) > -70]
    return float(L(np.mean(p[L(p) > L(np.mean(p)) - 10])))


def oversampled_peak(x, block):
    """Largest 4x-oversampled magnitude per block, both channels linked."""
    y = np.abs(resample_poly(x, 4, 1, axis=1)).max(0)
    return y[: x.shape[1] // block * block * 4].reshape(-1, block * 4).max(1)


def limit(x, ceiling):
    B = 32
    need = np.minimum(1.0, ceiling / np.maximum(oversampled_peak(x, B), 1e-9))
    coef = 1 - np.exp(-B / SR / 0.09)
    env = np.empty_like(need)
    g = 1.0
    for i, r in enumerate(need):
        g = min(r, g + (1 - g) * coef)
        env[i] = g
    L = 8
    look = np.lib.stride_tricks.sliding_window_view(np.pad(env, (1, L), mode="edge"), L + 2)[
        : len(env)
    ].min(1)
    smooth = np.convolve(np.pad(look, (L - 1, 0), mode="edge"), np.ones(L) / L, mode="valid")
    gain = np.interp(np.arange(x.shape[1]), np.arange(len(smooth)) * B + B / 2, smooth)
    return x * gain, gain


def render(verbose=True):
    NOTES.clear()
    KICKS.clear()
    mx = Mix()
    compose(mx)

    pump = duck_curve(0.62, 0.20)
    light = duck_curve(0.30, 0.14)
    deep = duck_curve(0.85, 0.13)
    chop = gate_curve(4.0, "11110011001100101100110110101010") * gate_curve(
        24.0, "11110110110111101111011011101010", 0.2
    )
    chop = chop.astype(np.float32)
    stems = {}
    for name, b in mx.bus.items():
        if GAINS[name] is None:
            stems[name] = np.zeros_like(b)
            continue
        b = b * np.float32(db(GAINS[name]))
        if name in ("pad", "choir"):
            b = shape_fft(b, band(185, None, 2)) * pump * chop
        elif name in ("sub", "bass"):
            b *= deep
        elif name in ("arp", "glass", "lead", "shimmer"):
            b *= light
        stems[name] = b.astype(np.float32)

    # Returns are high-passed so the tails stay out of the low mids, and they
    # dip on each color flip so one chord does not smear into the next.
    flips = np.ones(PRE + N)
    for t in (20, 22, 24, 26, 28, 30, 48):
        i, k = PRE + smp(t), smp(0.35)
        flips[i - smp(0.01) : i] *= 1 - 0.85 * ramp(smp(0.01))
        flips[i : i + k] *= 0.15 + 0.85 * ramp(k)
    for name, sends, ir, lo in (
        ("plate", SEND_PLATE, impulse("plate", 1.5, (0.7, 1.1, 1.0, 0.6), 0.008, 0.004), 350),
        ("hall", SEND_HALL, impulse("hall", 4.2, (2.0, 3.4, 2.8, 1.4), 0.024, 0.030), 320),
    ):
        if GAINS[name] is None:
            stems[name] = np.zeros((2, PRE + N), np.float32)
            continue
        s = sum(stems[k].astype(np.float64) * g for k, g in sends.items())
        wet = fftconvolve(s, ir, axes=1)[:, : PRE + N]
        wet = shape_fft(
            wet,
            lambda f, lo=lo: (
                band(lo, 8500, 2)(f)
                * (1 - 0.3 * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / 3200) / 0.5) ** 2))
            ),
        )
        stems[name] = (wet * flips * pump * db(GAINS[name])).astype(np.float32)

    shape = curve(RIDES, 0.012) * breaths()
    for k in stems:
        stems[k] *= shape.astype(np.float32)
    x = sum(s.astype(np.float64) for s in stems.values())
    return master(x, verbose), stems


def master(x, verbose):
    x = sosfiltfilt(butter(2, 24, "highpass", fs=SR, output="sos"), x, axis=1)
    mid, side = x.mean(0), (x[0] - x[1]) / 2
    side = shape_fft(side, band(130, None, 4))  # mono lows
    x = np.stack([mid + side, mid - side])[:, PRE:]
    x *= db(-16.0 - lufs(x))
    up = resample_poly(x, 4, 1, axis=1)
    if verbose:
        a = np.abs(up).max(0)
        print(
            f"into saturation: peak {a.max():.2f}, over 0.5 for {np.mean(a > 0.5) * 100:.1f}% of the time"
        )
    x = resample_poly(np.tanh(up * 1.15) / 1.15, 1, 4, axis=1)

    fade = np.ones(N)
    a = smp(0.004)
    fade[:a] = 0.02 + 0.98 * ramp(a)
    i, j = smp(57.4), smp(59.88)
    fade[i:j] = ramp(j - i)[::-1] ** 1.5
    fade[j:] = 0
    x *= fade

    gain = db(TARGET_LUFS - lufs(x))
    for _ in range(4):
        y, g = limit(x * gain, db(CEILING_DBTP))
        gain *= db(TARGET_LUFS - lufs(y))
    y, g = limit(x * gain, db(CEILING_DBTP))
    if verbose:
        print(
            f"limiter: deepest {20 * np.log10(g.min()):.1f} dB, below -1 dB for {np.mean(g < db(-1)) * 100:.1f}% of the time"
        )
    return y


def write(x, path):
    d = rng("dither")
    q = np.round(
        x.T * (2**23 - 1) + d.uniform(-0.5, 0.5, x.T.shape) + d.uniform(-0.5, 0.5, x.T.shape)
    )
    q[smp(59.95) :] = 0
    q = np.clip(q, -(2**23), 2**23 - 1).astype("<i4")
    raw = q.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(raw)


if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    mix, _ = render()
    write(mix, out)
    print(f"wrote {out}  {mix.shape[1]} samples  {lufs(mix):.2f} LUFS")
