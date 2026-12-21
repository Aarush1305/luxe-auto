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


# ---- heist kit: material-true one-shots and loops (Louvre video) ----
def glass(sec=1.4):
    tt = t(sec); y = hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 9)
    for k in range(14):  # falling shards: short bright pings at random times
        t0 = 0.05 + rng.random() * 0.9; f = 2500 + rng.random() * 5000; m = tt > t0
        y[m] += 0.5 * np.sin(2 * np.pi * f * (tt[m] - t0)) * np.exp(-(tt[m] - t0) * 40)
    return y * env(len(tt), 0.001, 0.4)


def grinder(sec=6):
    tt = t(sec); f = 2900 + 120 * np.sin(2 * np.pi * 0.7 * tt)
    whine = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    grit = hp(rng.standard_normal(len(tt)), 3000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * tt)))
    return loop_fade(0.35 * whine + 0.9 * grit)


def clank(sec=1.2):
    tt = t(sec); y = 0
    for k, a in [(1, 1), (2.32, 0.7), (3.87, 0.5), (5.1, 0.3)]:
        y = y + a * np.sin(2 * np.pi * 620 * k * tt) * np.exp(-tt * (5 + k * 2))
    return y + rng.standard_normal(len(tt)) * np.exp(-tt * 120) * 0.8


def step(sec=0.18):
    tt = t(sec); return LP(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 45) * 2 + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 40)


def scooter(sec=6):
    tt = t(sec); f = 95 + 35 * (tt / sec)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + LP(rng.standard_normal(len(tt)), 1200) * 0.5
    return LP(y, 1800) * env(len(tt), 0.2, 0.6)


def siren(sec=8):
    tt = t(sec); f = 650 + 250 * np.sign(np.sin(2 * np.pi * 0.9 * tt))
    return loop_fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6)


def music_heist(sec=95, bpm=96):
    """Tense heist bed: pulsing low synth ostinato, ticking hats, swelling pad, in D minor."""
    tt = t(sec); beat = 60 / bpm; y = np.zeros(len(tt))
    pad = sum(np.sin(2 * np.pi * f * tt) for f in (73.4, 110.0, 146.8, 174.6)) * 0.12 * (0.7 + 0.3 * np.sin(2 * np.pi * tt / 16))
    y += LP(pad, 900)
    notes = [73.4, 73.4, 87.3, 73.4, 65.4, 73.4, 98.0, 87.3]
    for i in range(int(sec / (beat / 2))):
        t0 = i * beat / 2; n0 = int(t0 * SR); n = int(beat / 2 * SR); f = notes[i % len(notes)]
        seg = np.arange(min(n, len(tt) - n0)) / SR
        y[n0:n0 + len(seg)] += 0.35 * np.sign(np.sin(2 * np.pi * f * seg)) * np.exp(-seg * 7)
        if i % 2 == 1:
            m = min(int(0.05 * SR), len(tt) - n0)
            y[n0:n0 + m] += hp(rng.standard_normal(m), 6000) * np.exp(-np.arange(m) / SR * 90) * 0.25
        if i % 8 == 0:
            m = min(int(0.4 * SR), len(tt) - n0); sg = np.arange(m) / SR
            y[n0:n0 + m] += np.sin(2 * np.pi * 50 * sg) * np.exp(-sg * 8) * 0.6
    y = LP(y, 4000)
    return y * env(len(tt), 1.0, 3.0)


def heist_kit(out):
    for name, fn in {"glass": glass, "grinder": grinder, "clank": clank, "step": step, "scooter": scooter,
                     "siren": siren, "music_heist": music_heist}.items():
        save(os.path.join(out, f"{name}.wav"), fn()); print("[sfx]", name)


# ---------- nuke kit (Goldsboro 1961) ----------
def click(sec=0.25):
    tt = t(sec); y = np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt * 260) + hp(rng.standard_normal(len(tt)), 2000) * np.exp(-tt * 400) * 0.8
    m = tt > 0.045; y[m] += 0.6 * np.sin(2 * np.pi * 1800 * (tt[m] - 0.045)) * np.exp(-(tt[m] - 0.045) * 160)
    return y


def jet(sec=12):
    tt = t(sec); rumble = LP(rng.standard_normal(len(tt)), 180) * 3
    roar = LP(hp(rng.standard_normal(len(tt)), 300), 1800) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * tt))
    whine = 0.08 * np.sin(2 * np.pi * np.cumsum(2400 + 40 * np.sin(2 * np.pi * 0.3 * tt)) / SR)
    return loop_fade(rumble + roar + whine)


def hiss(sec=6):
    tt = t(sec); y = hp(rng.standard_normal(len(tt)), 1800) * (0.75 + 0.25 * LP(rng.standard_normal(len(tt)), 6) * 8)
    return loop_fade(LP(y, 7000))


def beep(sec=0.35):
    tt = t(sec); return np.sin(2 * np.pi * 1320 * tt) * env(len(tt), 0.005, 0.08) * (tt < 0.22)


def tear(sec=1.6):
    tt = t(sec); y = hp(rng.standard_normal(len(tt)), 500) * (0.5 + 0.5 * (rng.random(len(tt)) > 0.97)) * np.exp(-tt * 1.6)
    f = 140 * np.exp(-tt * 0.8) + 40
    y += 0.9 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 2.2) * LP(np.ones(len(tt)), 50)
    for k in range(8):
        t0 = rng.random() * 0.9; m = tt > t0
        y[m] += 0.6 * np.sin(2 * np.pi * (500 + rng.random() * 900) * (tt[m] - t0)) * np.exp(-(tt[m] - t0) * 25)
    return LP(y, 5000)


def chute(sec=1.4):
    tt = t(sec); y = LP(rng.standard_normal(len(tt)), 1500) * np.exp(-((tt - 0.15) / 0.12) ** 2) * 2.5
    y += LP(rng.standard_normal(len(tt)), 400) * np.exp(-tt * 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt)) * 1.2
    return y


def thud(sec=1.2):
    tt = t(sec); f = 70 * np.exp(-tt * 6) + 30
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * 1.4 + LP(rng.standard_normal(len(tt)), 600) * np.exp(-tt * 14) * 1.5


def pencil(sec=4):
    tt = t(sec); strokes = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2.2 * tt + 2 * np.sin(2 * np.pi * 0.7 * tt)))
    return loop_fade(LP(hp(rng.standard_normal(len(tt)), 2500), 8000) * (0.3 + 0.7 * LP(strokes, 30)), 0.2)


def dig(sec=0.5):
    tt = t(sec); y = hp(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 18) * 1.3
    m = tt > 0.12; y[m] += LP(rng.standard_normal(int(m.sum())), 500) * np.exp(-(tt[m] - 0.12) * 12) * 1.2
    return y


def pump(sec=10):
    tt = t(sec); f = 42
    chug = np.sin(2 * np.pi * f * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt)) ** 4
    return loop_fade(chug + LP(rng.standard_normal(len(tt)), 900) * 0.5 + hp(rng.standard_normal(len(tt)), 3000) * 0.12)


def stamp(sec=0.6):
    tt = t(sec); return LP(rng.standard_normal(len(tt)), 1200) * np.exp(-tt * 40) * 2 + np.sin(2 * np.pi * 110 * tt) * np.exp(-tt * 25)


def tractor(sec=10):
    tt = t(sec); f = 38 + 2 * np.sin(2 * np.pi * 0.2 * tt)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + LP(rng.standard_normal(len(tt)), 700) * 0.6
    return loop_fade(LP(y, 900))


def paper(sec=0.6):
    tt = t(sec); return LP(hp(rng.standard_normal(len(tt)), 1500), 7000) * np.exp(-((tt - 0.2) / 0.12) ** 2)


def typekey(sec=0.12):
    tt = t(sec); return hp(rng.standard_normal(len(tt)), 1500) * np.exp(-tt * 120) + np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 90) * 0.5


def music_nuke(sec=100, bpm=88):
    """Cold-war bed: low string drone, slow timpani pulse, ticking clock, rising minor pad, in C minor."""
    tt = t(sec); beat = 60 / bpm; y = np.zeros(len(tt))
    pad = sum(a * np.sin(2 * np.pi * f * tt + 0.3 * np.sin(2 * np.pi * 0.11 * tt * (i + 1))) for i, (f, a) in enumerate([(65.4, 1), (98.0, 0.6), (130.8, 0.5), (155.6, 0.4), (196.0, 0.2)]))
    y += LP(pad, 700) * 0.14 * (0.6 + 0.4 * np.sin(2 * np.pi * tt / 20) ** 2)
    for i in range(int(sec / beat)):
        n0 = int(i * beat * SR)
        if i % 4 in (0, 3):
            m = min(int(0.6 * SR), len(tt) - n0); sg = np.arange(m) / SR
            y[n0:n0 + m] += 0.5 * np.sin(2 * np.pi * (60 * np.exp(-sg * 4) + 42) * sg) * np.exp(-sg * 6)
        m = min(int(0.04 * SR), len(tt) - n0)
        y[n0:n0 + m] += hp(rng.standard_normal(m), 4000) * np.exp(-np.arange(m) / SR * 150) * 0.12
    # plucked motif every 2 bars
    motif = [261.6, 311.1, 392.0, 311.1, 233.1, 261.6]
    for b in range(int(sec / (beat * 8))):
        for j, f in enumerate(motif):
            n0 = int((b * 8 + j) * beat * SR); m = min(int(1.2 * SR), len(tt) - n0)
            if m <= 0: continue
            sg = np.arange(m) / SR
            y[n0:n0 + m] += 0.12 * (np.sin(2 * np.pi * f * sg) + 0.3 * np.sin(4 * np.pi * f * sg)) * np.exp(-sg * 3.5)
    return LP(y, 5000) * env(len(tt), 1.0, 3.0)


def nuke_kit(out):
    for name, fn in {"click": click, "jet": jet, "hiss": hiss, "beep": beep, "tear": tear, "chute": chute, "thud": thud,
                     "pencil": pencil, "dig": dig, "pump": pump, "stamp": stamp, "tractor": tractor, "paper": paper,
                     "type": typekey, "music_nuke": music_nuke}.items():
        save(os.path.join(out, f"{name}.wav"), fn()); print("[sfx]", name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--heist", action="store_true", help="only build the heist kit")
    ap.add_argument("--nuke", action="store_true", help="only build the nuke kit")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    if a.nuke:
        nuke_kit(a.out); return
    if a.heist:
        heist_kit(a.out); return
    lib = {"whoosh": whoosh, "boom": boom, "ding": ding, "riser": riser, "tick": tick,
           "crickets": crickets, "wind": wind, "fire": fire, "plane": plane,
           "crowd": crowd, "fan": fan, "war": war, "music_tanpura": music}
    for name, fn in lib.items():
        save(os.path.join(a.out, f"{name}.wav"), fn())
        print("[sfx]", name)


if __name__ == "__main__":
    main()
