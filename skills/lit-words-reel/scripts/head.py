"""Track the speaker's head and write build/head.js for the film: one [centre x, centre y, face width] per frame, in cut-out pixels, smoothed.

  python head.py <folder with raw frames (0000.jpg ...)> [build/head.js]
Needs opencv-python and numpy. About 25 ms per frame. Check the printed ranges: a jump means the detector caught something else.
"""
import glob, json, os, sys
import cv2, numpy as np
src = sorted(glob.glob(os.path.join(sys.argv[1], '*.jpg'))); out = sys.argv[2] if len(sys.argv) > 2 else 'build/head.js'
if not src: sys.exit('no .jpg frames in ' + sys.argv[1])
fc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_alt2.xml'); T = []
for p in src:
    g = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2GRAY); k = 720 / g.shape[1]; f = fc.detectMultiScale(cv2.resize(g, None, fx=k, fy=k), 1.08, 4, minSize=(60, 60))
    T.append([v / k for v in max(f, key=lambda r: r[2])] if len(f) else None)
i = np.array([n for n, f in enumerate(T) if f])
if len(i) < 2: sys.exit('no face found')
A = np.array([T[n] for n in i], float); C = np.stack([A[:, 0] + A[:, 2] / 2, A[:, 1] + A[:, 3] / 2, A[:, 2]], 1)
def med(x, n=9): q = np.pad(x, n // 2, 'edge'); return np.median(np.lib.stride_tricks.sliding_window_view(q, n), 1)
def gau(x, s): r = int(s * 3); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); return np.convolve(np.pad(x, r, 'edge'), k / k.sum(), 'valid')
S = np.stack([gau(med(np.interp(range(len(T)), i, C[:, j])), s) for j, s in ((0, 4), (1, 4), (2, 14))], 1).round(1)
os.makedirs(os.path.dirname(out) or '.', exist_ok=True); open(out, 'w').write('window.HEAD=' + json.dumps(S.tolist()) + ';')
print(f'{len(T)} frames, face found in {len(i)}; x {S[:,0].min()}..{S[:,0].max()}  y {S[:,1].min()}..{S[:,1].max()}  width {S[:,2].min()}..{S[:,2].max()}')
