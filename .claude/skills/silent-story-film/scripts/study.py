"""Study a reference film frame by frame.  py -3.10 study.py <video> <out folder>
-> shots.md (every shot: time, length, light, colour, movement), sheet*.jpg (2 pictures a second), music.wav / music.m4a (its sound, untouched)"""
import json, os, subprocess, sys
import cv2, numpy as np
V, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); ff = lambda *a: subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)
c = cv2.VideoCapture(V); fps = c.get(5); P = None; R = []
while True:
    ok, f = c.read()
    if not ok: break
    s = cv2.resize(f, (180, 320)); L = cv2.cvtColor(s, cv2.COLOR_BGR2LAB)[..., 0] * (100 / 255); h = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY); H = cv2.calcHist([h], [0, 1, 2], None, [12, 6, 6], [0, 180, 0, 256, 0, 256]); cv2.normalize(H, H)
    warm = (((h[..., 0] < 25) | (h[..., 0] > 165)) & (h[..., 1] > 70) & (h[..., 2] > 40)).mean() * 100; cool = ((h[..., 0] > 90) & (h[..., 0] < 140) & (h[..., 1] > 40) & (h[..., 2] > 40)).mean() * 100
    R.append([L.mean(), *np.percentile(L, [5, 95]), h[..., 1].mean() / 2.55, warm, cool, cv2.absdiff(g, P[0]).mean() if P else 0, cv2.compareHist(H, P[1], cv2.HISTCMP_BHATTACHARYYA) if P else 0]); P = (g, H)
R = np.array(R); C = [0]
for i in range(2, len(R)):
    if R[i, 6] > 14 and R[i, 7] > .28 and R[i, 6] > 2.2 * np.median(R[max(0, i - 8):i + 9, 6]) and i - C[-1] > 6: C.append(i)
C.append(len(R)); d = np.diff(C) / fps; md = [f"# {os.path.basename(V)}", f"{len(R)} frames, {len(R) / fps:.1f} s, {len(d)} shots, average {d.mean():.1f} s (shortest {d.min():.1f}, longest {d.max():.1f}). Cuts inside whip pans or flashes can be missed: check the sheets.", "", "| # | from | to | s | lightness (dark-bright) | colour | warm % | cool % | movement |", "|---|---|---|---|---|---|---|---|---|"]
for n, (a, b) in enumerate(zip(C, C[1:]), 1): q = R[a + 1:b].mean(0) if b - a > 2 else R[a]; md.append(f"| {n} | {a / fps:.2f} | {b / fps:.2f} | {(b - a) / fps:.1f} | {q[0]:.0f} ({q[1]:.0f}-{q[2]:.0f}) | {q[3]:.0f} | {q[4]:.0f} | {q[5]:.0f} | {q[6]:.1f} |")
open(os.path.join(O, "shots.md"), "w", encoding="utf-8").write("\n".join(md) + "\n"); print("\n".join(md[:2]))
ff("-i", V, "-vf", "fps=2,scale=240:-2,tile=8x4", "-q:v", "3", os.path.join(O, "sheet%d.jpg"))
if b"audio" in subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", V], capture_output=True).stdout: ff("-i", V, "-vn", "-c:a", "copy", os.path.join(O, "music.m4a")); ff("-i", V, "-vn", "-ac", "2", "-ar", "44100", os.path.join(O, "music.wav"))
