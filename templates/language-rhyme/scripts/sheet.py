# py -3.10 scripts/sheet.py <stills dir> out.png [columns]
import cv2, glob, os, sys, numpy as np
fs = sorted(glob.glob(sys.argv[1] + "/*.jpg")); c = int(sys.argv[3]) if len(sys.argv) > 3 else 8; im = []
for p in fs:
    a = cv2.imread(p); cv2.putText(a, os.path.basename(p)[:-4].lstrip("f_"), (6, 26), 0, .8, (0, 0, 0), 5); cv2.putText(a, os.path.basename(p)[:-4].lstrip("f_"), (6, 26), 0, .8, (255, 255, 255), 2); im.append(a)
while len(im) % c: im.append(np.zeros_like(im[0]))
cv2.imwrite(sys.argv[2], np.vstack([np.hstack(im[i:i + c]) for i in range(0, len(im), c)]))
