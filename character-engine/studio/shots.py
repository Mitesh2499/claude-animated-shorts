"""One picture per shot on numbered sheets.  py -3.10 shots.py <film folder> [where 0..1, default .75] [only,these,ids]  -> out/shots1.jpg, shots2.jpg ..."""
import json, os, subprocess, sys, glob
from PIL import Image, ImageDraw
D = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else .75; only = sys.argv[3].split(",") if len(sys.argv) > 3 else None
S = [s for s in json.load(open(f"{D}/src/timeline.json", encoding="utf8"))["scenes"] if not only or s["id"] in only]; F = [round(s["from"] + (s["to"] - 1 - s["from"]) * k) for s in S]
for f in glob.glob(f"{D}/out/test/shot_*.jpg") + glob.glob(f"{D}/out/shots?.jpg"): os.remove(f)
r = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../studio/film.mjs"), "stills", D, ",".join(map(str, F)), "--scale", "0.42", "--to", "out/test/shot_"], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-3000:]); sys.exit(1)
W, H, C = 453, 806, 5
for n in range(0, len(S), 10):
    P = list(zip(S, F))[n:n + 10]; I = Image.new("RGB", (W * C, H * ((len(P) + C - 1) // C)), "white")
    for i, (s, f) in enumerate(P):
        im = Image.open(f"{D}/out/test/shot_{f:05d}.jpg").resize((W - 6, H - 6)); ImageDraw.Draw(im).text((8, 8), f"{s['id']} {f}", fill="red"); I.paste(im, (i % C * W, i // C * H))
    I.save(f"{D}/out/shots{n // 10 + 1}.jpg", quality=88)
print("sheets:", (len(S) + 9) // 10, r.stdout.strip())
