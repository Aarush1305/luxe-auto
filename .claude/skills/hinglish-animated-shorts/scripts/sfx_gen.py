#!/usr/bin/env python3
"""Synthesize a small royalty-free SFX + music library (pure numpy, no downloads).

    python3 sfx_gen.py --out <skill>/assets/sfx

One-shots: whoosh, boom, ding, riser, tick, swoosh_soft
Ambience loops (12 s): crickets, wind, fire, plane, crowd, fan, war
Music bed: music_tanpura.wav (75 s): drone + santoor-like plucks + soft pulse, in D.
"""
import argparse
import os
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def save(path, x, stereo=True):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    if stereo and x.ndim == 1:
        x = np.stack([x, x], axis=1)
    data = (x * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2 if stereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t(sec):
    return np.arange(int(SR * sec)) / SR


def lp(x, cutoff):
    """One-pole low-pass; cutoff may be an array (time-varying)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    if np.ndim(cutoff):
        return lp(x, cutoff)
    a = np.exp(-2 * np.pi * cutoff / SR)
    from scipy.signal import lfilter  # optional speedup
    return lfilter([1 - a], [1, -a], x)


try:
    import scipy  # noqa: F401
    LP = lp_fast
except ImportError:
    LP = lambda x, c: lp(x, c) if np.ndim(c) else lp(x, c)  # noqa: E731


def hp(x, cutoff):
    return x - LP(x, cutoff)


def env(n, a, d, shape=2.0):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nd:] *= np.linspace(1, 0, nd) ** shape
    return e


def stereo_pan(x, pan):
    pan = np.broadcast_to(pan, x.shape)
    return np.stack([x * np.sqrt(1 - (pan + 1) / 2), x * np.sqrt((pan + 1) / 2)], axis=1)


def whoosh(sec=0.55):
    n = int(SR * sec); x = rng.standard_normal(n)
    tt = t(sec); sweep = 300 + 5000 * np.sin(np.pi * tt / sec) ** 2
    y = lp(x, sweep) * np.sin(np.pi * tt / sec) ** 3
    return stereo_pan(y, np.linspace(-0.8, 0.8, n))


def boom(sec=1.8):
    tt = t(sec); f = 55 * np.exp(-tt * 3) + 32
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
    y += LP(rng.standard_normal(len(tt)), 400) * np.exp(-tt * 9) * 3
    return y


def ding(sec=2.2):
    tt = t(sec); y = 0
    for k, a in [(1, 1), (2.76, 0.5), (5.4, 0.25), (8.9, 0.12)]:
        y = y + a * np.sin(2 * np.pi * 880 * k * tt) * np.exp(-tt * (2 + k))
    return y * env(len(tt), 0.002, 0.3)


def riser(sec=1.6):
    tt = t(sec); f = 200 * (8 ** (tt / sec))
    y = 0.4 * np.sin(2 * np.pi * np.cumsum(f) / SR) + LP(rng.standard_normal(len(tt)), 600 + 6000 * tt / sec) * 0.8
    return y * (tt / sec) ** 2


def tick(sec=0.12):
    tt = t(sec); return np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 80) + rng.standard_normal(len(tt)) * np.exp(-tt * 200) * 0.3


def loop_fade(x, fade=0.5):
    n = int(fade * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x


def crickets(sec=12):
    tt = t(sec); y = np.zeros(len(tt))
    for k in range(9):
        f = 4200 + rng.uniform(-500, 900); rate = rng.uniform(14, 22); ph = rng.uniform(0, 6)
        chirp = (np.sin(2 * np.pi * rate * tt + ph) > 0.6).astype(float)
        gate = (np.sin(2 * np.pi * rng.uniform(0.2, 0.5) * tt + ph) > -0.2).astype(float)
        y += np.sin(2 * np.pi * f * tt) * LP(chirp * gate, 300) * rng.uniform(0.3, 1)
    y += LP(rng.standard_normal(len(tt)), 300) * 0.15
    return loop_fade(y)


def wind(sec=12):
    tt = t(sec); x = rng.standard_normal(len(tt))
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * tt) * np.sin(2 * np.pi * 0.07 * tt + 1)
    return loop_fade(LP(x, 500) * (0.4 + mod))


def fire(sec=12):
    tt = t(sec); base = LP(rng.standard_normal(len(tt)), 900) * 0.6
    cr = np.zeros(len(tt)); idx = rng.integers(0, len(tt) - 400, 260)
    for i in idx:
        cr[i:i + 300] += rng.standard_normal(300) * np.exp(-np.arange(300) / 40) * rng.uniform(0.5, 2)
    return loop_fade(base + hp(cr, 1500))


def plane(sec=12):
    tt = t(sec); y = 0
    for f, a in [(62, 1), (124, 0.6), (186, 0.35), (93, 0.4)]:
        y = y + a * np.sin(2 * np.pi * f * tt + 0.3 * np.sin(2 * np.pi * 0.4 * tt))
    y = y * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * tt)) + LP(rng.standard_normal(len(tt)), 400) * 0.8
    return loop_fade(y)


def crowd(sec=12):
    tt = t(sec); y = np.zeros(len(tt))
    for k in range(14):
        f0 = rng.uniform(110, 240); syl = (np.sin(2 * np.pi * rng.uniform(3, 6) * tt + k) > 0).astype(float)
        voice = np.sign(np.sin(2 * np.pi * f0 * tt * (1 + 0.05 * np.sin(2 * np.pi * 0.7 * tt + k))))
        y += LP(voice * LP(syl, 20), 1200) * rng.uniform(0.3, 1)
    return loop_fade(y)


def fan(sec=12):
    tt = t(sec); return loop_fade(LP(rng.standard_normal(len(tt)), 250) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * tt)) + 0.2 * np.sin(2 * np.pi * 100 * tt))


def war(sec=12):
    y = plane(sec) * 0.5 + wind(sec) * 0.6
    for at in [1.5, 5.2, 8.7, 10.9]:
        b = boom(1.8) * 0.5; i = int(at * SR); y[i:i + len(b)] += b[:len(y) - i]
    return loop_fade(y)


def music(sec=75, bpm=84):
    tt = t(sec); n = len(tt)
    # tanpura-ish drone: Pa Sa Sa Sa cycle on D (147 Hz) with buzz harmonics
    drone = np.zeros(n); cyc = 2.4; notes = [220.0, 293.66, 293.66, 146.83]
    for k in range(int(sec / cyc) * 4 + 4):
        st = int(k * cyc / 4 * SR); f = notes[k % 4]; L = int(3.2 * SR)
        seg = np.arange(min(L, n - st)) / SR
        if st >= n:
            break
        s = sum(np.sin(2 * np.pi * f * h * seg) / h ** 1.1 for h in range(1, 9))
        drone[st:st + len(seg)] += s * np.exp(-seg * 0.9) * 0.25
    drone = LP(drone, 1800)
    # santoor-like plucks: D minor pentatonic (D F G A C) motif
    scale = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33]
    beat = 60 / bpm / 2
    pat = [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 3, 5, 4, 3, 2, 3]
    pl = np.zeros(n)
    for k in range(int(sec / beat)):
        if k * beat < 3:
            continue
        if rng.random() < 0.18:
            continue
        f = scale[pat[k % len(pat)]] * (2 if (k // 16) % 4 == 3 else 1)
        st = int(k * beat * SR); L = int(1.2 * SR); seg = np.arange(min(L, n - st)) / SR
        tone = (np.sin(2 * np.pi * f * seg) + 0.5 * np.sin(2 * np.pi * f * 2.01 * seg) + 0.2 * np.sin(2 * np.pi * f * 3.02 * seg))
        pl[st:st + len(seg)] += tone * np.exp(-seg * 4.5) * (0.7 if k % 2 else 1.0)
    # soft low pulse (tabla-ish thump on beats 1 and 3)
    pulse = np.zeros(n)
    for k in range(int(sec / (beat * 2))):
        if k * beat * 2 < 6:
            continue
        st = int(k * beat * 2 * SR); seg = np.arange(int(0.35 * SR)) / SR
        if st + len(seg) > n:
            break
        f = 80 * np.exp(-seg * 12) + 55
        pulse[st:st + len(seg)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-seg * 9) * (1 if k % 2 == 0 else 0.6)
    # string pad
    pad = np.zeros(n)
    for f in [146.83, 220.0, 293.66, 349.23]:
        pad += LP(np.sign(np.sin(2 * np.pi * f * tt * (1 + 0.003 * np.sin(2 * np.pi * 0.3 * tt)))) * 0.2, 900)
    pad *= 0.5 + 0.5 * np.sin(2 * np.pi * tt / 16) ** 2
    mix = drone * 1.0 + pl * 0.55 + pulse * 0.6 + pad * 0.35
    L = mix + np.roll(pl, int(0.011 * SR)) * 0.15
    R = mix + np.roll(pl, int(0.017 * SR)) * 0.15
    out = np.stack([L, R], axis=1)
    fade = int(2 * SR); out[:fade] *= np.linspace(0, 1, fade)[:, None]; out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    lib = {"whoosh": whoosh, "boom": boom, "ding": ding, "riser": riser, "tick": tick,
           "crickets": crickets, "wind": wind, "fire": fire, "plane": plane,
           "crowd": crowd, "fan": fan, "war": war, "music_tanpura": music}
    for name, fn in lib.items():
        save(os.path.join(a.out, f"{name}.wav"), fn())
        print("[sfx]", name)


if __name__ == "__main__":
    main()
