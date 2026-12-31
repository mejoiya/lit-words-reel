"""One frame per shot, next to each other: does every cut really change the picture?

  python variety.py <video.mp4> <out.jpg> [end second] [first frame of each shot, comma separated]

Without a list the cuts are found by picture change; quick whips and flashes can add or hide some, so give the list when you have it.
Look at the sheet and ask of every neighbouring pair: other subject size, other place, other colour? At least two of the three.
There is no score on purpose. Colour and layout differences were tried and did not separate a lively film from one that kept showing the same view.
"""
import sys, cv2, numpy as np
v, out = sys.argv[1:3]; c = cv2.VideoCapture(v); fps = c.get(5) or 30; end = float(sys.argv[3]) * fps if len(sys.argv) > 3 and float(sys.argv[3]) else 1e9; F = []
while len(F) < end:
    ok, f = c.read()
    if not ok: break
    F.append(cv2.resize(f, (216, 384), interpolation=cv2.INTER_AREA))
def hist(f): h = cv2.calcHist([cv2.cvtColor(f, cv2.COLOR_BGR2LAB)], [0, 1, 2], None, [4, 8, 8], [0, 256, 90, 170, 90, 170]).ravel(); return np.sqrt(h / max(h.sum(), 1))
if len(sys.argv) > 4: cuts = [int(x) for x in sys.argv[4].split(',')]
else:
    d = np.array([0] + [np.abs(a.astype(int) - b).mean() for a, b in zip(F, F[1:])]); cuts = [0]
    for i in range(3, len(F) - 6):
        if d[i] > 18 and d[i] == d[max(0, i - 4):i + 5].max() and i - cuts[-1] >= 8 and hist(F[i - 3]) @ hist(F[min(i + 5, len(F) - 1)]) < .93: cuts.append(i)
cuts = [x for x in cuts if x < len(F)]; n = np.diff(cuts + [len(F)]) / fps; T = []
for a, d in zip(cuts, n):
    t = F[int(a + d * fps * .6)].copy(); cv2.rectangle(t, (0, 0), (100, 20), (0, 0, 0), -1); cv2.putText(t, f'{a}  {d:.1f}s', (4, 15), 0, .45, (0, 255, 255), 1, cv2.LINE_AA); T.append(t)
while len(T) % 8: T.append(np.zeros_like(T[0]))
cv2.imwrite(out, np.vstack([np.hstack(T[i:i + 8]) for i in range(0, len(T), 8)])); print(f'{out}: {len(cuts)} shots, length median {np.median(n):.2f} s, longest {n.max():.2f} s. Now look at it.')
