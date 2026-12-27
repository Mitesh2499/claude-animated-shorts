"""Photograph every reusable part: py -3.10 studio/parts/make.py [voxel|neon-lyrics]  ->  studio/parts/<look>.jpg
Each part is one second of a tiny film (studio/parts/<look>/src/film.ts); names come from the 'const PARTS' keys there. Also a quick test of the engine."""
import json, os, re, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
for look in sys.argv[1:] or ["voxel", "neon-lyrics"]:
    D = os.path.join(H, look); names = re.findall(r"^  \"([^\"]+)\": ", open(os.path.join(D, "src", "film.ts"), encoding="utf-8").read(), re.M); n = len(names)
    json.dump({"fps": 30, "frames": n * 30, "aspect": "1:1", "scenes": [{"id": "P", "from": 0, "to": n * 30, "sync": []}], "beats": [i * 0.5 for i in range(n * 2 + 2)], "energy": {"hz": 2, "values": [0.5] * (n * 2 + 2)}, "words": [{"w": w, "t0": 0, "t1": 0.2} for w in ("गाना", "सपना")]}, open(os.path.join(D, "src", "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False)
    subprocess.run(["node", os.path.join(H, "..", "film.mjs"), "stills", D, ",".join(str(i * 30 + 20) for i in range(n)), "--scale", "0.4", "--samples", "6"], check=True)
    W, B, C = 432, 40, 5; S = Image.new("RGB", (C * W, -(-n // C) * (W + B)), "#ffffff"); d = ImageDraw.Draw(S); f = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 21)
    for i, name in enumerate(names): x, y = i % C * W, i // C * (W + B); S.paste(Image.open(os.path.join(D, "out", "test", f"f_{i * 30 + 20:05d}.jpg")), (x, y)); d.text((x + 10, y + W + 6), name, "#111111", f)
    S.save(os.path.join(H, look + ".jpg"), quality=86); shutil.rmtree(os.path.join(D, "out")); print(look, n, "parts ->", os.path.join(H, look + ".jpg"))
