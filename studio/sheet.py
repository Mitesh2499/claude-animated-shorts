"""contact sheet of out/sheet/: py sheet.py <dir> <every nth> <first frame> <fps>"""
import glob, os, sys
from PIL import Image, ImageDraw
d, n, a, fps = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); L = sorted(glob.glob(os.path.join(d, "*.jp*g"))); I = [Image.open(f) for f in L]; w = 236; h = round(w * I[0].height / I[0].width); C = 10
for p in range(0, len(I), 30):
    P = I[p:p + 30]; S = Image.new("RGB", (C * w, -(-len(P) // C) * h)); q = ImageDraw.Draw(S)
    for i, im in enumerate(P): S.paste(im.resize((w, h)), (i % C * w, i // C * h)); q.text((i % C * w + 5, i // C * h + 4), f"{(a + (p + i) * n) / fps:.1f}s", "yellow")
    S.save(os.path.join(os.path.dirname(d), f"sheet{p // 30 + 1}.jpg"), quality=88)
print(len(I), "frames -> out/sheet1.jpg ...")
