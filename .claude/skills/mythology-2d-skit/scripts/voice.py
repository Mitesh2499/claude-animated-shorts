"""Lip-sync data from the finished sound.  python voice.py <film folder>
Reads audio/music.wav (or .m4a) and "lines" in shots.json ([from, to, who, words]); writes src/voice.json (60 values a second: how open, how wide or round, who speaks)
and prints the pitch of every line: two people in one recording can usually be told apart by it. Needs numpy, scipy, soundfile (voice-lab python)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
D = sys.argv[1]; S = json.load(open(os.path.join(D, "shots.json"), encoding="utf-8")); wav = os.path.join(D, "audio", "music.wav")
if not os.path.exists(wav): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(D, "audio", "music.m4a"), wav], check=True)
x, sr = sf.read(wav); x = x.mean(1) if x.ndim > 1 else x; hz, hop = 60, sr / 60; n = int(len(x) / hop)
def env(lo, hi):
    y = sosfilt(butter(4, [lo, hi], "band", fs=sr, output="sos"), x); return np.array([np.sqrt(np.mean(y[max(0, int(i * hop - hop)):int(i * hop + hop)] ** 2) + 1e-12) for i in range(n)])
E, lowb, highb = env(180, 3800), env(250, 900), env(1500, 3500); o, w = np.zeros(n), np.zeros(n); R = np.log(highb / lowb)
for a, b, who, words in S["lines"]:
    i, j = int(a * hz), min(n, int(b * hz)); e = E[i:j]; top = np.percentile(e, 92); v = np.clip((e / top - 0.1) / 0.9, 0, 1) ** 0.75; o[i:j] = v; q = R[i:j]; m, d = np.median(q), q.std() + 1e-6; w[i:j] = np.clip((q - m) / (1.4 * d), -1, 1) * (v > 0.1)
    f = []
    for t in np.arange(a, b - 0.05, 0.02):
        s = x[int(t * sr):int((t + 0.05) * sr)]; s = s - s.mean()
        if np.sqrt((s ** 2).mean()) < 0.02: continue
        c = np.correlate(s, s, "full")[len(s) - 1:]; lo, hi = int(sr / 400), int(sr / 75); k = lo + int(np.argmax(c[lo:hi])); f += [sr / k] if c[k] > 0.45 * c[0] else []
    sys.stdout.buffer.write(f"{a:6.2f}-{b:5.2f} {who:8s} pitch {np.median(f) if len(f) > 4 else 0:4.0f} Hz  loud {e.max():.2f}  {words}\n".encode("utf-8"))
json.dump({"hz": hz, "o": [round(float(v), 2) for v in o], "w": [round(float(v), 2) for v in w], "who": [[a, b, k] for a, b, k, _ in S["lines"]]}, open(os.path.join(D, "src", "voice.json"), "w")); print("src/voice.json written")
