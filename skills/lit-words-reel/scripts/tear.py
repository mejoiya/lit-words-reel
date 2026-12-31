"""Paper that rips in three held steps. Makes every picture that rip() in props.js needs, from nothing (no stock paper).

  python tear.py <assets dir> [--color 700008] [--seed 3]
Writes skin.jpg (whole coloured paper), tear0..2.png (crack, half open, open; the hole is see-through) and tearw0..2.png (only the white fibre, used to colour a word
white where it lies on the fibre). 1400x2300. Another --seed gives another crack. --color is the paper under full light, hex.
"""
import argparse, os, cv2, numpy as np
a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('--color', default='700008'); a.add_argument('--seed', type=int, default=3); a = a.parse_args(); os.makedirs(a.out, exist_ok=True)
W, H = 1400, 2300; rng = np.random.default_rng(a.seed); y, x = np.mgrid[0:H, 0:W].astype(np.float32); col = np.float32([int(a.color[i:i + 2], 16) for i in (4, 2, 0)])
# crumple: folds are the edges between many tilted flat pieces
S = 4; h, w = H // S, W // S; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); hp = np.zeros((h, w), np.float32)
wob = lambda k: cv2.resize(rng.normal(0, 1, (k * 2, k)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); X0, Y0 = xx + 9 * wob(7) + 3 * wob(24), yy + 9 * wob(7) + 3 * wob(24)      # bent, so no fold is ruler-straight
for n, amp in ((34, .020), (120, .012)):
    p = rng.uniform(0, 1, (n, 2)) * [w, h]; g = rng.normal(0, 1, (n, 2)); d = np.sqrt(np.stack([(X0 - q[0]) ** 2 + (Y0 - q[1]) ** 2 for q in p])); i = d.argmin(0); e = np.partition(d, 1, 0); fold = np.exp(-(e[1] - e[0]) / 1.6)
    hp += amp * ((X0 - p[i, 0]) * g[i, 0] + (Y0 - p[i, 1]) * g[i, 1]) / (w / np.sqrt(n)) * 1.6 + amp * 2.4 * fold * np.clip(wob(9), -1, 1)
hp += .02 * wob(5)
hp = cv2.GaussianBlur(cv2.resize(cv2.GaussianBlur(hp, (0, 0), 1.6), (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 2); grain = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.1) * 2
light = (1.25 - .75 * np.clip(np.hypot((x - W * .42) / W, (y - H * .42) / H) * 1.5, 0, 1))[..., None]; skin = np.clip(col * (1 + hp[..., None] * 3 + grain[..., None] * .035) * light, 0, 255); cv2.imwrite(f'{a.out}/skin.jpg', skin.astype(np.uint8), [1, 93])
def crack(seed, amp, rough=.55):
    r = np.random.default_rng(seed); z = np.zeros(W + 1); q = amp
    for o in range(9): k = 2 ** o * 3; z += q * np.interp(np.linspace(0, k, W + 1), range(k + 2), r.uniform(-1, 1, k + 2)); q *= rough
    return z[:W].astype(np.float32)
sm = lambda v: cv2.GaussianBlur(v[None], (0, 0), 3.2)[0]; aa = lambda c: np.clip(c + .5, 0, 1); X = np.arange(W); s = a.seed * 31
up = crack(s, 70); lo = up + crack(s + 1, 16); wa, wb = 12 + sm(np.abs(crack(s + 2, 64, .52))), 12 + sm(np.abs(crack(s + 3, 72, .52))); slope = -(X - W / 2) * .115; cy = 1130; flap = lambda c, r, k: k * np.exp(-np.abs((X - c) / r) ** 2.6)
for i, (ga, gb, ka, kb, fa, fb) in enumerate([(4, 6, .22, .25, 0, 0), (95, 80, .6, .65, 1, 1), (215, 190, .95, 1, 1.35, 1.3)]):
    A, B = cy + slope + up - ga, cy + slope + lo + gb                                               # the hole is between A and B
    ra = A - 8 - wa * ka - (flap(1040, 150, 135) + flap(300, 210, 50)) * fa; rb = B + 8 + wb * kb + (flap(620, 250, 105) + flap(120, 110, 40)) * fb      # the coloured skin ends here, white core between
    red = aa(ra[None] - y) + aa(y - rb[None]); wh = np.clip(aa(A[None] - y) * aa(y - ra[None] + 1) + aa(y - B[None]) * aa(rb[None] - y + 1), 0, 1)
    d = np.where(y < cy + slope[None], np.clip((y - ra[None]) / np.maximum(A - ra, 1)[None], 0, 1), np.clip((rb[None] - y) / np.maximum(rb - B, 1)[None], 0, 1))
    sh = .80 + hp * 2.6 + .20 * np.sin(d * 2.6 + .4) - .30 * np.exp(-d * 9) + grain * .012; lift = cv2.GaussianBlur((red < .5).astype(np.float32), (0, 0), 16)
    rgb = skin * (1 - .35 * np.clip(lift * 1.6, 0, 1))[..., None] * red[..., None] + np.clip(sh, 0, 1.02)[..., None] * np.float32([240, 244, 247]) * wh[..., None]
    al = np.clip(red + wh, 0, 1); al2 = al + np.clip(np.roll(cv2.GaussianBlur(al, (0, 0), 20), 14, 0), 0, .85) * (1 - al)                                                        # paper throws a shadow into the hole
    cv2.imwrite(f'{a.out}/tear{i}.png', np.dstack([np.clip(rgb / np.maximum(al2, 1e-3)[..., None], 0, 255), al2 * 255]).astype(np.uint8)); cv2.imwrite(f'{a.out}/tearw{i}.png', np.dstack([np.full((H, W, 3), 255.), wh * 255]).astype(np.uint8))
print('skin.jpg, tear0-2.png, tearw0-2.png in', a.out)
