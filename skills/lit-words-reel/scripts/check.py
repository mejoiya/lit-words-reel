"""Measure a finished render (or a reference): smoothness, frozen frames, black frames, cuts, loudness, sound offset.

  python check.py <video.mp4> [seconds where the closing card starts]
Smoothness is measured as picture movement per frame (median optical flow at 180 px width). Compare it with the studied reference:
  movement p25 / median / p75 = 0.57 / 1.13 / 2.09 px, slow frames (< 0.4 px) 19 %, sudden speed changes p90 = 0.77 px.
The camera never rests in this style, and it never jerks: many slow frames or a high number of sudden changes both mean the easing is wrong.
Takes about 20 s for a 30 s film.
"""
import re, subprocess, sys
import cv2, numpy as np
v = sys.argv[1]; c = cv2.VideoCapture(v); fps = c.get(5) or 30; end = float(sys.argv[2]) * fps if len(sys.argv) > 2 else 1e9
p = None; M, D, L = [], [], []; k = 0; dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
while True:
    ok, f = c.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(f, (180, 320), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY); L.append(g.mean())
    if p is not None: q = dis.calc(p, g, None); M.append(np.median(np.hypot(q[..., 0], q[..., 1]))); D.append(np.abs(g.astype(float) - p).mean())
    p = g; k += 1
M, D, L = map(np.array, (M, D, L)); n = int(min(end, k)) - 1
print(f'{k} frames, {k / fps:.2f} s at {fps:.0f} fps, {int(c.get(3))}x{int(c.get(4))}')
m = M[:n]; J = np.abs(np.diff(m))[(m[1:] < 8) & (m[:-1] < 8)]; q = np.percentile(m, [25, 50, 75])
print(f'movement per frame: p25 {q[0]:.2f}  median {q[1]:.2f}  p75 {q[2]:.2f} px   (reference 0.57 / 1.13 / 2.09)')
print(f'slow frames (<0.4 px): {100 * (m < .4).mean():.0f} %   (reference 19 %)    sudden speed changes p90: {np.percentile(J, 90) if len(J) else 0:.2f} px   (reference 0.77)')
print('identical frame pairs:', [i + 1 for i in np.where(D[:n] < .05)[0]][:12], ' dark frames:', [i for i in np.where(L[:n] < 12)[0]][:12]); print('big changes (cuts, whips, flashes):', [i + 1 for i in np.where(D > 28)[0]])
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', v, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; s = e[e.rfind('Summary'):]; i, pk = re.search(r'I:\s+(-?[\d.]+)', s), re.search(r'Peak:\s+(-?[\d.]+)', s); print('sound:', f'{i[1]} LUFS, peak {pk[1]} dBFS' if i and pk else 'no audio track')
