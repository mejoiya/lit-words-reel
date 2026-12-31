"""How strong is the light round a word? Measures the brightness at growing distances from the white letters and compares it with the studied reel.

  python glow.py <picture or video> <x0,y0,x1,y1 box round ONE white word> [frame number, for a video]
Choose a word that stands on something dark. Takes a second.
"""
import sys
import cv2, numpy as np
p, b = sys.argv[1], list(map(int, sys.argv[2].split(',')))
if len(sys.argv) > 3: c = cv2.VideoCapture(p); c.set(1, int(sys.argv[3])); im = c.read()[1]
else: im = cv2.imread(p)
if im is None: sys.exit('cannot read ' + p)
a = 110; X0, Y0, X1, Y1 = max(0, b[0] - a), max(0, b[1] - a), min(im.shape[1], b[2] + a), min(im.shape[0], b[3] + a); r = im[Y0:Y1, X0:X1]
m = np.zeros(r.shape[:2], np.uint8); m[b[1] - Y0:b[3] - Y0, b[0] - X0:b[2] - X0] = 1; m &= (r.min(-1) > 215).astype(np.uint8)
if m.sum() < 50: sys.exit('no white letters in that box')
d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); REF = {5: (95, 82, 54), 9: (77, 63, 35), 14: (60, 46, 23), 21: (37, 28, 13), 33: (19, 15, 7), 50: (11, 9, 4)}
print('letters', tuple(int(v) for v in np.median(r[m > 0], 0)[::-1]), ' studied reel (248, 244, 240)')
for q, ref in REF.items():
    s = (d > q * .82) & (d <= q * 1.2); v = tuple(int(x) for x in np.median(r[s], 0)[::-1]) if s.sum() > 30 else None; print(f'{q:3d} px away: {v}   studied reel {ref}')
