"""Film sound from the shot list, made from nothing (no sample files, no rights).  py -3.10 sound.py <film folder>  ->  audio/mix.wav (-14 LUFS)
Beds (last the whole shot, cross-faded into the next): wind water stream waterfall rain fire crickets birds city sea
Hits (at a time): bell drop step thunder whoosh gong knock.   music in shots.json: "calm" (default), "wonder", "tense" or "none"; root note "D"."""
import json, os, sys, zlib
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
D = sys.argv[1] if len(sys.argv) > 1 else "."; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "templates", "_shared"))
from audio_master import master
S = json.load(open(os.path.join(D, "shots.json"), encoding="utf-8")); T = json.load(open(os.path.join(D, "src", "timeline.json"), encoding="utf-8")); fps, SR = T["fps"], 48000; N = int(T["frames"] / fps * SR); t = np.arange(N) / SR; R = np.random.default_rng(7)
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x); low = lambda x, f, o=2: sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def slow(rate, seed, lo=0.0, hi=1.0): r = np.random.default_rng(seed); n = int(t[-1] * rate) + 4; return np.interp(t * rate, np.arange(n), r.uniform(lo, hi, n))
def noise(seed): return np.random.default_rng(seed).normal(size=N)
def stereo(f): return np.stack([f(1), f(2)], 1)
def grains(seed, rate, make):
    r = np.random.default_rng(seed); o = np.zeros((N, 2)); k = 0.0
    while True:
        k += r.exponential(1 / rate); i = int(k * SR)
        if i >= N: return o
        g = make(r); p = r.uniform(0.15, 0.85); e = min(N, i + len(g)); o[i:e] += g[: e - i, None] * [np.sqrt(1 - p), np.sqrt(p)]
def blip(r): d = r.uniform(0.03, 0.09); n = int(d * SR); x = np.arange(n) / SR; f = r.uniform(420, 1500); return np.sin(2 * np.pi * (f * x + f * r.uniform(1, 5) * x * x)) * np.sin(np.pi * np.arange(n) / n) ** 2 * r.uniform(0.1, 0.6)
def crack(r): n = int(r.uniform(0.002, 0.012) * SR); return r.normal(size=n) * np.exp(-np.arange(n) / n * 5) * r.uniform(0.2, 1) ** 2
def chirp(r): n = int(r.uniform(0.25, 0.7) * SR); x = np.arange(n) / SR; f = r.uniform(2300, 4200); k = r.integers(2, 6); return np.sin(2 * np.pi * np.cumsum(f + r.uniform(200, 800) * np.sin(2 * np.pi * k / (n / SR) * x)) / SR) * np.abs(np.sin(np.pi * k * np.arange(n) / n)) ** 1.5 * np.sin(np.pi * np.arange(n) / n) * r.uniform(0.05, 0.4)
def cricket(s): f = 4300 + 260 * s; g = (np.sin(2 * np.pi * 27 * t + s) > -0.1) * (np.sin(2 * np.pi * (0.72 + 0.11 * s) * t + s * 2) > -0.25); return np.sin(2 * np.pi * f * t) * low(g.astype(float), 120) * 0.12
BED = {"wind": lambda: stereo(lambda s: band(noise(10 + s), 130, 900) * slow(0.6, s, 0.25, 1) + 0.25 * band(noise(12 + s), 900, 2600) * slow(0.9, s + 5, 0, 1) ** 2) * 0.34, "water": lambda: stereo(lambda s: band(noise(20 + s), 300, 1700) * slow(1.7, s + 20, 0.1, 1) ** 2) * 0.13 + grains(3, 5, blip) * 0.2, "stream": lambda: stereo(lambda s: band(noise(30 + s), 500, 4500)) * 0.12 + grains(4, 30, blip) * 0.22, "waterfall": lambda: stereo(lambda s: low(noise(40 + s), 1400) + 0.4 * band(noise(42 + s), 1400, 7000)) * 0.32, "sea": lambda: stereo(lambda s: band(noise(50 + s), 90, 2600) * (0.15 + 0.85 * np.maximum(0, np.sin(2 * np.pi * 0.11 * t + 0.35 * s)) ** 2.2)) * 0.36, "rain": lambda: stereo(lambda s: band(noise(60 + s), 900, 9000)) * 0.13 + grains(6, 60, crack) * 0.3, "fire": lambda: stereo(lambda s: band(noise(70 + s), 60, 420) * slow(5, s + 70, 0.3, 1)) * 0.12 + grains(7, 13, crack) * 0.4, "crickets": lambda: np.stack([cricket(0) + 0.5 * cricket(2), cricket(1) + 0.5 * cricket(2)], 1) * 0.6, "birds": lambda: grains(8, 1.6, chirp) * 0.5, "city": lambda: stereo(lambda s: low(noise(90 + s), 380) * slow(0.4, s + 90, 0.5, 1)) * 0.5}
def tone(parts, d, decay): x = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * x + i) * np.exp(-x * decay * (1 + 0.55 * i)) for i, (f, a) in enumerate(parts)) * np.minimum(1, x / 0.003)
HIT = {"bell": lambda: tone([(392, 0.5), (394.2, 0.4), (788, 0.42), (1182, 0.3), (1629, 0.2), (2130, 0.13), (3010, 0.06)], 6, 0.62) * 0.36, "gong": lambda: tone([(98, 0.8), (99.4, 0.6), (231, 0.4), (367, 0.25), (512, 0.15)], 8, 0.4) * 0.5, "drop": lambda: np.concatenate([blip(np.random.default_rng(k)) * 0.8 for k in (3, 5)]), "step": lambda: band(R.normal(size=int(0.28 * SR)), 250, 3800) * np.exp(-np.arange(int(0.28 * SR)) / SR * 17) * 0.5, "knock": lambda: tone([(180, 0.8), (410, 0.4), (890, 0.2)], 0.3, 26) * 0.7, "thunder": lambda: low(R.normal(size=5 * SR), 170) * np.exp(-np.arange(5 * SR) / SR * 0.9) * 2.4, "whoosh": lambda: band(R.normal(size=int(1.1 * SR)), 250, 3000) * np.sin(np.pi * np.arange(int(1.1 * SR)) / (1.1 * SR)) ** 2 * 0.4}
out = np.zeros((N, 2)); wet = np.zeros((N, 2)); amb = {}; X = int(0.45 * SR)
for c, s in zip(T["scenes"], S["shots"]):
    a, b = int(c["from"] / fps * SR), int(c["to"] / fps * SR)
    for q in s["sound"]:
        w, g = q["what"], q.get("gain", 1); i = a + int(q.get("at", 0) * SR)
        if w in BED: e = amb.setdefault(w, np.zeros(N)); m = np.zeros(N); m[max(0, i - (X if not q.get("at") else 0)): min(N, b + X)] = g; amb[w] = np.maximum(e, m)
        elif w in HIT: h = HIT[w]() * g; k = min(N, i + len(h)); wet[i:k] += h[: k - i, None] * [0.9, 1.0]
        else: sys.exit(f"{s['id']}: no sound called '{w}'. Beds: {', '.join(BED)}. Hits: {', '.join(HIT)}")
for w, e in amb.items(): k = np.hanning(2 * X); out += BED[w]() * fftconvolve(e, k / k.sum(), "same")[:, None]
mu = S.get("music", "calm")
if mu != "none":      # a quiet bed of strings that opens with the film, and a few flute-like notes on the shot changes
    root = 440 * 2 ** (({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9}[S.get("root", "D")] - 9) / 12) / 4; ch = {"calm": [[0, 7, 12, 16, 19], [-3, 4, 9, 12, 16], [-7, 0, 5, 9, 12], [0, 7, 12, 14, 19]], "wonder": [[0, 7, 14, 16, 23], [5, 12, 16, 19, 21], [-3, 4, 11, 12, 19], [0, 7, 14, 16, 19]], "tense": [[0, 7, 12, 15, 18], [-4, 3, 8, 12, 15], [1, 8, 13, 17, 20], [0, 7, 12, 15, 19]]}[mu]; L = T["scenes"]
    for i, c in enumerate(L):
        a, b = c["from"] / fps, c["to"] / fps; env = np.clip((t - a + 0.9) / 1.8, 0, 1) * np.clip((b + 0.9 - t) / 1.8, 0, 1); env = env * env * (3 - 2 * env)
        for j, n in enumerate(ch[i % 4]):
            f = root * 2 * 2 ** (n / 12)
            for d in (-0.35, 0.28): p = 2 * np.pi * f * (1 + d / 100 * 0.6) * t; v = sum(np.sin(h * p + j) / h ** 1.7 for h in (1, 2, 3, 4, 5)); wet += (v * env * (0.03 + 0.03 * i / max(1, len(L) - 1)) * (0.8 + 0.2 * slow(0.5, i * 9 + j)))[:, None] * ([1, 0.6] if d < 0 else [0.6, 1])
        for k, n in enumerate(np.array(ch[i % 4])[[4, 3, 2]] + 12):
            s0 = a + 0.35 + k * 1.15; m = (t >= s0) & (t < s0 + 2.4)
            if s0 > b - 0.8: break
            x = t[m] - s0; f = root * 2 * 2 ** (n / 12); p = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.minimum(1, x * 1.6) * np.sin(2 * np.pi * 5.1 * x))) / SR; v = (np.sin(p) + 0.28 * np.sin(2 * p) + 0.08 * np.sin(3 * p) + 0.05 * band(R.normal(size=len(x)), 1200, 5000)) * np.minimum(1, x / 0.14) * np.exp(-x * 1.15); wet[m] += v[:, None] * 0.085
n = int(2.6 * SR); ir = np.random.default_rng(5).normal(size=(n, 2)) * np.exp(-np.arange(n) / SR * 2.3)[:, None]; ir = np.stack([low(ir[:, k], 4200) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); rev = np.stack([fftconvolve(wet[:, k] + 0.15 * out[:, k], ir[:, k])[:N] for k in (0, 1)], 1); y = out + 0.75 * wet + 0.5 * rev; f = np.minimum(1, np.minimum(t / 0.25, (t[-1] - t) / 0.7)); y *= f[:, None]
r = master(y / np.abs(y).max() * 0.7, SR); y = r[0]; os.makedirs(os.path.join(D, "audio"), exist_ok=True); wavfile.write(os.path.join(D, "audio", "mix.wav"), SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); print("audio/mix.wav", f"{N / SR:.2f} s", r[1])
