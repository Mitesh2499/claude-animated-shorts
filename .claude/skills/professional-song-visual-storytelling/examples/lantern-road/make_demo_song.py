"""Original 28.2 s instrumental used to test the skill (no rights issues). Known truth: 90 BPM, 4/4, bar = 2.6667 s;
intro 0.00, verse 5.33, hole 12.50-13.33, chorus 13.33, outro 24.00, end 28.2.   py -3.10 make_demo_song.py out.wav"""
import sys, numpy as np, soundfile as sf
SR = 44100; B = 60 / 90; BAR = 4 * B; DUR = 28.2; N = int(DUR * SR); L = np.zeros((N, 2)); rng = np.random.default_rng(7); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(t, x, g=1.0, pan=0.0):
    i = int(t * SR); x = x[: max(0, N - i)]; L[i : i + len(x)] += (x * g)[:, None] * [np.sqrt(0.5 - pan / 2), np.sqrt(0.5 + pan / 2)]
def bell(m, d=2.2): t = np.arange(int(d * SR)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.25 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 2.4) * np.minimum(1, t * 400)
def pad(ms, d): t = np.arange(int(d * SR)) / SR; e = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3); return sum(np.sin(2 * np.pi * hz(m) * k * t + k) / k ** 1.6 for m in ms for k in (1, 1.003, 2, 3)) * e / len(ms)
def bass(m, d): t = np.arange(int(d * SR)) / SR; return np.tanh(2 * np.sin(2 * np.pi * hz(m) * t)) * np.exp(-t * 1.5) * np.minimum(1, t * 200) * np.minimum(1, (d - t) / 0.02)
def kick(): t = np.arange(int(0.3 * SR)) / SR; return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 11)
def noise(d, dec, hp): t = np.arange(int(d * SR)) / SR; x = rng.standard_normal(len(t)); return (np.diff(x, prepend=0) if hp else x) * np.exp(-t * dec)
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]; seq = [0, 1, 0, 1, 3, 1, 2, 3, 1, 2]; mel = [76, 72, 71, 69, 72, 71, 67, 69]
for b in range(10):
    t0 = b * BAR; c = CH[seq[b]]; ch = 5 <= b < 9; ver = 2 <= b < 5; hole = b == 4; end = 12.5 if hole else t0 + BAR
    put(t0, pad(c, min(BAR + 0.2, end - t0)), 0.10 + 0.10 * ch + 0.03 * ver)
    if ch: put(t0, pad([m + 12 for m in c], BAR + 0.1), 0.10, 0.3)
    for i in range(8):
        t = t0 + i * B / 2
        if t < end - 0.05 and (b < 9 or i < 5): put(t, bell(c[[0, 1, 2, 1, 0, 2, 1, 2][i]] + 12 + 12 * ch, 0.5 if hole and i > 3 else 2.2), 0.13 + 0.03 * ch, 0.4 * (-1) ** i)
    if ver or ch:
        for q in range(4):
            t = t0 + q * B
            if t >= end - 0.05: continue
            if q % 2 == 0 or ch: put(t, bass(c[0] - 24 if c[0] > 52 else c[0] - 12, B * 0.95), 0.17 + 0.07 * ch); put(t, kick(), 0.35 + 0.35 * ch)
            if ch and q % 2: put(t, noise(0.25, 18, False), 0.10)
            if ch: put(t + B / 2, noise(0.06, 70, True), 0.06, 0.3)
    if ch:
        for q in range(2): put(t0 + q * 2 * B, bell(mel[(b - 5) * 2 + q] + 12, 2.6), 0.2)
put(5 * BAR, noise(2.5, 2.0, True), 0.12); put(26.667, bell(69, 1.5), 0.2); put(26.667, bell(57, 1.5), 0.2)
L *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.25)[:, None]; sf.write(sys.argv[1], (L / np.abs(L).max() * 0.84).astype(np.float32), SR, subtype="PCM_16")
