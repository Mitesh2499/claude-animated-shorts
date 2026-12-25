"""How much keeps happening on screen? Compare a film with the reference reels.
py -3.10 pace.py film.mp4 [more.mp4 ...] [--curve out.png]
Colour/layout only: it cannot see story, faces or beauty. Numbers are for comparison, not a score."""
import sys, os, cv2, numpy as np
CHG = 0.35  # palette distance that counts as a new setting
STEP = 0.1  # seconds between samples
def load(p):
    c = cv2.VideoCapture(p); fps = c.get(5); k = max(1, round(fps * STEP)); F = []; n = 0
    while c.grab():
        if n % k == 0:
            f = c.retrieve()[1]; h, w = f.shape[:2]
            F.append(cv2.cvtColor(cv2.resize(f, (72, round(72 * h / w)), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, cv2.COLOR_BGR2LAB))
        n += 1
    return np.array(F), k / fps, n / fps
def hist(f):
    H = cv2.calcHist([f], [0, 1, 2], None, [5, 8, 8], [0, 100, -80, 80, -80, 80]); H = cv2.GaussianBlur(H.reshape(5, 64), (3, 1), 0).ravel(); return H / H.sum()
def measure(p):
    F, dt, dur = load(p); s = round(1 / dt); d = lambda n: np.array([np.sqrt(((F[i] - F[i - n]) ** 2).sum(-1)).mean() for i in range(n, len(F))])
    fast, sec = d(1), d(s); H = [hist(f) for f in F]; D = lambda a, b: 0.5 * np.abs(a - b).sum()
    # a "setting" lasts while the palette stays near its running average; new one when it differs for 0.4 s
    cut, avg, start, far = [0], H[0].copy(), 0, 0
    for i in range(1, len(H)):
        if D(H[i], avg) > CHG: far += 1
        else: far = 0; avg = avg * 0.9 + H[i] * 0.1
        if far >= round(0.4 / dt): start = i - far + 1; cut.append(start); avg = np.mean(H[start:i + 1], 0); far = 0
    L = np.diff(cut + [len(F)]) * dt; quiet = sec < 9; run = best = at = 0
    for i, q in enumerate(quiet):
        run = run + 1 if q else 0
        if run > best: best, at = run, (i - run + 1) * dt
    return dict(dur=dur, settings=len(L), per10=len(L) / dur * 10, longest=L.max(), median=float(np.median(L)), change1s=sec.mean(), first3=sec[:round(2 / dt)].mean(), weakest3=min(sec[i:i + 3 * s].mean() for i in range(len(sec) - 3 * s)), quiet=best * dt, quiet_at=at, borders=[round(c * dt, 1) for c in cut[1:]], curve=sec, dt=dt)
if __name__ == "__main__":
    a = sys.argv[1:]; out = a[a.index("--curve") + 1] if "--curve" in a else None; files = [x for x in a if x.endswith(".mp4")]
    print(f"{'film':30s}   dur settings /10s longest median | change/1s first3s weakest3s | longest quiet (from)"); R = []
    for f in files:
        m = measure(f); R.append(m); name = "/".join(f.replace("\\", "/").split("/")[-3:])[-30:]
        print(f"{name:30s} {m['dur']:5.1f} {m['settings']:5d} {m['per10']:6.1f} {m['longest']:6.1f} {m['median']:6.1f}  | {m['change1s']:7.1f} {m['first3']:8.1f} {m['weakest3']:8.1f}  | {m['quiet']:.1f} s ({m['quiet_at']:.1f})\n    new setting at {m['borders']}")
    if out:
        im = np.full((130 * len(R), 1000, 3), 255, np.uint8)
        for j, m in enumerate(R):
            y = lambda v: int(130 * j + 125 - min(v, 60) * 2); c = m["curve"]
            cv2.polylines(im, [np.array([[int(i / len(c) * 999), y(v)] for i, v in enumerate(c)])], False, (180, 60, 20), 2); cv2.line(im, (0, y(9)), (999, y(9)), (0, 0, 220), 1); cv2.putText(im, os.path.basename(files[j])[:20] + " " + os.path.basename(os.path.dirname(os.path.dirname(os.path.abspath(files[j]))))[:20], (6, 130 * j + 16), 0, 0.45, (0, 0, 0), 1)
        cv2.imwrite(out, im)
