"""Contact sheet of close-together frames, to study a reference or review a render.

  python strip.py <video> <out.jpg> <from frame> <to frame> <step> <columns> <width px>
Read motion at step 2-3; a sheet with one frame a second hides everything that matters in this style.
"""
import sys, cv2, numpy as np
v, o, a, b, st, co, w = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:8])
c = cv2.VideoCapture(v); c.set(1, a); L = []
for f in range(a, b + 1):
    ok, i = c.read()
    if not ok: break
    if (f - a) % st: continue
    i = cv2.resize(i, (w, int(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA); cv2.rectangle(i, (0, 0), (42, 16), (0, 0, 0), -1); cv2.putText(i, str(f), (3, 12), 0, .42, (0, 255, 255), 1); L.append(i)
if not L: sys.exit('no frames read')
while len(L) % co: L.append(L[0] * 0)
cv2.imwrite(o, np.vstack([np.hstack(L[k:k + co]) for k in range(0, len(L), co)]), [1, 90]); print(o, len(L), 'cells')
