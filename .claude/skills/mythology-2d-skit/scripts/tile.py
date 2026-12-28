"""Test stills side by side.  py -3.10 tile.py <film folder> [columns]   out/test/f_*.jpg -> out/test/tile.jpg"""
import glob, sys
from PIL import Image
D = sys.argv[1]; c = int(sys.argv[2]) if len(sys.argv) > 2 else 6; I = [Image.open(f) for f in sorted(glob.glob(D + "/out/test/f_*.jpg"))]; w, h = I[0].size; S = Image.new("RGB", (w * c, h * -(-len(I) // c)))
for i, m in enumerate(I): S.paste(m, (i % c * w, i // c * h))
S.save(D + "/out/test/tile.jpg", quality=88)
