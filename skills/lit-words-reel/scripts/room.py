"""Make the footage ready for lamps: the speaker's own room without the speaker, and both graded low-key with slanted window light on the wall.

  python room.py plate <assets dir> [--gain .9]           raw/ + cut/ -> plate.jpg   (tripod shots: the wall behind the speaker is taken from other moments, the rest is filled in)
  python room.py cut <assets dir> <build/head.js> <from> <to> [--gain .62]   cut/ -> lit/   (window side bright, other side dark, falls off to the lap)
Run `cut` in 3 or 4 parts at the same time, it takes about 0.3 s per frame. The original cut-outs stay as they are.
This relights the room. It adds nothing that was not there except light: say so when you hand over. A wall that is dark already needs only --gain.
"""
import argparse, glob, json, os, re, cv2, numpy as np
p = argparse.ArgumentParser(); p.add_argument('mode', choices=['plate', 'cut']); p.add_argument('dir'); p.add_argument('rest', nargs='*'); p.add_argument('--gain', type=float); p.add_argument('--window', type=int, default=1); a = p.parse_args(); LUM = np.float32([.07, .71, .22])
if a.mode == 'plate':
    R = sorted(glob.glob(f'{a.dir}/raw/*.jpg')); pick = R[::max(1, len(R) // 40)]; I = []; M = []
    for f in pick: I.append(cv2.imread(f)); c = cv2.imread(f.replace('raw', 'cut').rsplit('.', 1)[0] + '.webp', -1); M.append(cv2.dilate(c[..., 3], np.ones((25, 25))) > 8)
    I = np.stack(I).astype(np.float32); M = np.stack(M); I[M] = np.nan
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); P = np.concatenate([np.nanmedian(I[:, r:r + 64], 0) for r in range(0, I.shape[1], 64)])
    hole = np.isnan(P[..., 0]); P = np.nan_to_num(P).astype(np.uint8); h, w = hole.shape
    if hole.any(): k = 8; P2 = cv2.inpaint(cv2.resize(P, (w // k, h // k)), cv2.dilate(cv2.resize(hole.astype(np.uint8), (w // k, h // k)), np.ones((3, 3))), 5, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(cv2.dilate(hole.astype(np.float32), np.ones((9, 9))), (0, 0), 4)[..., None]; P = (P * (1 - s) + cv2.resize(P2, (w, h), interpolation=cv2.INTER_CUBIC) * s)
    P = P.astype(np.float32); H, W = h, w; y, x = np.mgrid[0:H, 0:W].astype(np.float32); t = np.deg2rad(-24); u, v = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t) - H * .32; q = W / 2160
    if W < H: q *= 1.6
    b = sum(1 / (1 + np.exp((np.abs(v - c * q) - wd * q) / (9 * q))) for c, wd in ((-330, 95), (-60, 105), (220, 100), (500, 80))); b *= 1 - .75 * (np.abs(((u + 80 * q) % (560 * q)) - 280 * q) < 22 * q); b = cv2.GaussianBlur(b.astype(np.float32), (0, 0), 7 * q) * np.exp(-((x - W * .42) / (W * .42)) ** 2) * a.window
    l = (P / 255) ** 2.2; Y = (l @ LUM)[..., None]; l = (Y + (l - Y) * 1.35) * (np.float32([.115, .105, .080]) + b[..., None] * np.float32([.26, .37, .48])) * 1.55 * (a.gain or 1); cv2.imwrite(f'{a.dir}/plate.jpg', np.clip(l, 0, 1) ** (1 / 2.2) * 255, [1, 93]); print('plate.jpg', W, H, f'filled in: {hole.mean():.0%}')
else:
    HD = json.loads(re.search(r'\[.*\]', open(a.rest[0]).read(), re.S)[0]); os.makedirs(f'{a.dir}/lit', exist_ok=True)
    for f in range(int(a.rest[1]), int(a.rest[2])):
        i = cv2.imread(f'{a.dir}/cut/{f:04d}.webp', -1); h, w = i.shape[:2]; hx, hy, hw = HD[min(f, len(HD) - 1)]; X = np.arange(w, dtype=np.float32)[None]; Yy = np.arange(h, dtype=np.float32)[:, None]
        side = (1.28 - .68 / (1 + np.exp(-(X - hx - .1 * hw) / (.3 * hw)))) * (1 - .55 * np.clip((Yy - hy - hw * .75) / (hw * 1.3), 0, 1)); l = (i[..., :3].astype(np.float32) / 255) ** 2.2 * (a.gain or .62) * side[..., None]
        k = np.clip((l @ LUM)[..., None] / .10, 0, 1); l = l * (.42 + .58 * k) * (np.float32([1.16, 1.03, .80]) * (1 - k) + np.float32([.86, .97, 1.10]) * k); Y = (l @ LUM)[..., None]; l = Y + (l - Y) * 1.12
        cv2.imwrite(f'{a.dir}/lit/{f:04d}.webp', np.dstack([np.clip(l, 0, 1) ** (1 / 2.2) * 255, i[..., 3]]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
