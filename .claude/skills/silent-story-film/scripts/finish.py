"""Picture + music, music untouched (stream copy).  py -3.10 finish.py <film folder>  -> out/final.mp4, then checks length, sound identity, shots, black frames"""
import json, os, subprocess, sys
import cv2, numpy as np
D = sys.argv[1]; S = json.load(open(os.path.join(D, "shots.json"), encoding="utf-8")); T = json.load(open(os.path.join(D, "src", "timeline.json"), encoding="utf-8")); M = os.path.join(D, S["music_file"]); P, O = os.path.join(D, "out", "picture.mp4"), os.path.join(D, "out", "final.mp4")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", P, "-i", M, "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-movflags", "+faststart", O], check=True)
pcm = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "22050", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(float); a, b = pcm(M), pcm(O); n = min(len(a), len(b)); same = np.corrcoef(a[:n], b[:n])[0, 1]
c = cv2.VideoCapture(O); k = 0; dark = []; prev = None; jump = []; L = []
while True:
    ok, f = c.read()
    if not ok: break
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (90, 160)).astype(float); L.append(g.mean()); dark.append(k) if g.max() < 14 else None
    if prev is not None and abs(g - prev).mean() > 22: jump.append(k)
    prev = g; k += 1
cuts = {s["from"] for s in T["scenes"]}; odd = [j for j in jump if min(abs(j - x) for x in cuts) > 1]; bad = []
if k != T["frames"]: bad.append(f"{k} frames, plan {T['frames']}")
if same < .999: bad.append(f"music differs from the file (correlation {same:.4f})")
if dark: bad.append(f"black frames: {dark[:5]}")
print(f"{'FAIL' if bad else 'PASS'}: {O}\n{k} frames = {k / T['fps']:.2f} s, music correlation {same:.4f}, {len(cuts)} shots, brightness {np.mean(L):.0f}/255"); [print("FAIL  ", x) for x in bad]
if odd: print("REVIEW sudden changes inside shots at", [f"{j / T['fps']:.2f}s" for j in odd][:12], "(fine if it is lightning, an explosion or a splash)")
sys.exit(bool(bad))
