"""QA of the finished music video against the ORIGINAL song and the storyboard. Exit 1 on FAIL.
  py -3.10 qa_music_video.py <project> [--video out/final.mp4]      -> out/qa/{qa.md, scenes.jpg, transitions.jpg}
Not reel_qa.py: that one gates on -14 LUFS and reel length, and here the song's own loudness and length are the law."""
import argparse, json, os, subprocess, sys
import cv2, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("project"); ap.add_argument("--video", default="out/final.mp4"); a = ap.parse_args(); P = lambda *x: os.path.join(a.project, *x)
song = json.load(open(P("analysis", "song.json"), encoding="utf-8")); sb = json.load(open(P("storyboard.json"), encoding="utf-8")); S = sb["scenes"]; fps = sb["format"]["fps"]; F, R, I = [], [], []; os.makedirs(P("out", "qa"), exist_ok=True)
# --- song identity
def pcm(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
o, v = pcm(song["file"]), pcm(P(a.video)); n = min(len(o), len(v)); N = 1 << int(np.ceil(np.log2(2 * n)))
x = np.fft.irfft(np.fft.rfft(v[:n], N) * np.conj(np.fft.rfft(o[:n], N)), N); lag = int(x.argmax()); lag = lag - N if lag > N // 2 else lag
u, w = (v[lag:n], o[: n - lag]) if lag >= 0 else (v[: n + lag], o[-lag:n]); c = float(np.dot(u, w) / (np.linalg.norm(u) * np.linalg.norm(w) + 1e-12)); g = 20 * np.log10(np.linalg.norm(u) / (np.linalg.norm(w) + 1e-12) + 1e-12)
I.append(f"soundtrack vs original: correlation {c:.4f}, offset {lag / 16:.1f} ms, gain {g:+.2f} dB, length {len(v)/16000:.3f} / {len(o)/16000:.3f} s")
if c < 0.98 or abs(g) > 0.3: F.append("the soundtrack is not the original song")
if abs(lag) / 16000 > 0.5 / fps: F.append(f"the song is shifted by {lag / 16:.0f} ms")
if len(v) < len(o) - 1600: F.append("the song is cut short")
# --- picture
cap = cv2.VideoCapture(P(a.video)); W, H = int(cap.get(3)), int(cap.get(4)); tw = 200; th = round(tw * H / W); lum, std, dif, prev = [], [], [], None
marks = {}                                                              # frame -> tiles wanted
for s in S:
    f0, f1 = round(s["t0"] * fps), round(s["t1"] * fps)
    for j, q in enumerate((0.04, 0.35, 0.65, 0.96)): marks.setdefault(min(f1 - 1, int(f0 + q * (f1 - f0))), []).append(("s", s["id"], j))
    if s is not S[-1]:
        for j, k in enumerate((-9, -4, -1, 0, 4, 9)): marks.setdefault(f1 + k, []).append(("t", s["id"], j))
tiles = {}; i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    m = cv2.cvtColor(cv2.resize(f, (180, round(180 * H / W)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32); lum.append(m.mean()); std.append(m.std()); dif.append(np.abs(m - prev).mean() if prev is not None else 0); prev = m
    for key in marks.get(i, []):
        t = cv2.resize(f, (tw, th), interpolation=cv2.INTER_AREA); cv2.putText(t, f"{key[1]} {i / fps:.2f}", (5, th - 5), 0, 0.4, (0, 0, 0), 1); cv2.putText(t, f"{key[1]} {i / fps:.2f}", (4, th - 6), 0, 0.4, (255, 255, 255), 1); tiles[key] = t
    i += 1
lum, std, dif = map(np.array, (lum, std, dif)); want = round(song["duration"] * fps); I.append(f"picture {W}x{H}, {i} frames at {cap.get(5):.2f} fps, song needs {want}")
if abs(i - want) > 1: F.append(f"picture is {i} frames, song needs {want}")
if [W, H] != sb["format"]["size"]: F.append(f"size {W}x{H}, storyboard says {sb['format']['size']}")
def runs(mask, k):
    out, st = [], None
    for j, b in enumerate(np.r_[mask, False]):
        if b and st is None: st = j
        if not b and st is not None:
            if j - st >= k: out.append((st, j))
            st = None
    return out
for p, q in runs(std < 3, 4): (R if any(s["transition_out"]["type"] == "fade" and abs(s["t1"] * fps - (p + q) / 2) < fps for s in S) or q >= i - 2 or p == 0 else F).append(f"blank frames {p / fps:.2f}-{q / fps:.2f} s")
for p, q in runs(dif < 0.05, int(1.0 * fps)): R.append(f"frozen picture {p / fps:.2f}-{q / fps:.2f} s: intended hold?")
dl = np.diff(lum); flick = [j for j in range(2, len(dl)) if abs(dl[j]) > 4 and abs(dl[j - 1]) > 4 and dl[j] * dl[j - 1] < 0]      # brightness bouncing up/down on consecutive frames
if len(flick) > 3: (F if len(flick) > 12 else R).append(f"flicker: {len(flick)} brightness reversals, first at {flick[0] / fps:.2f} s")
med = np.array([np.median(dif[max(0, j - 12): j + 12]) for j in range(i)]); cuts = [j for j in range(1, i) if dif[j] > 14 and dif[j] > 4 * (med[j] + 0.5)]; plan = [round(s["t1"] * fps) for s in S[:-1] if s["transition_out"]["type"] in ("cut", "match")]
for j in cuts:
    if any(s["transition_out"]["type"] in ("fade", "dissolve") and abs(j - s["t1"] * fps) <= fps * 0.6 for s in S): continue
    if not any(abs(j - k) <= 1 for k in plan): R.append(f"unplanned hard cut or jump at {j / fps:.2f} s")
for k in [round(s["t1"] * fps) for s in S[:-1] if s["transition_out"]["type"] == "cut"]:
    if not any(abs(j - k) <= 1 for j in cuts): R.append(f"planned cut at {k / fps:.2f} s is not visible")
I.append(f"hard cuts found: {[round(j / fps, 2) for j in cuts]}; mean motion {dif.mean():.2f}; luma {lum.min():.0f}-{lum.max():.0f}")
def sheet(kind, cols, path):
    rows = [s["id"] for s in S if (kind, s["id"], 0) in tiles]
    if not rows: return
    cv2.imwrite(path, np.vstack([np.hstack([tiles.get((kind, r, c), np.zeros((th, tw, 3), np.uint8)) for c in range(cols)]) for r in rows]), [1, 88])
sheet("s", 4, P("out", "qa", "scenes.jpg")); sheet("t", 6, P("out", "qa", "transitions.jpg"))
txt = [f"# QA: {'FAIL' if F else 'PASS'}"] + ["- " + s for s in I] + ["- **FAIL** " + s for s in F] + ["- REVIEW " + s for s in R] + ["", "Then look at scenes.jpg and transitions.jpg and finish templates/quality_control.md: numbers cannot judge faces, story or beauty."]
open(P("out", "qa", "qa.md"), "w", encoding="utf-8").write("\n".join(txt) + "\n"); print("\n".join(txt)); sys.exit(1 if F else 0)
