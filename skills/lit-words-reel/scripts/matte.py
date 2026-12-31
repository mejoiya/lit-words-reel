"""Cut the presenter out of a talking-head clip with Robust Video Matting (runs on CPU).

Writes <out>/raw/NNNN.jpg (the plain frame) and <out>/cut/NNNN.webp (the presenter with alpha), one pair per frame.
The film uses raw/ blurred as the background and cut/ sharp on top, which is what makes the subject pop.

  python matte.py <video.mp4> <model.torchscript> <assets_dir> [--width 1440]

Model: rvm_mobilenetv3_fp32.torchscript from https://github.com/PeterL1n/RobustVideoMatting (releases).
Needs: torch, numpy, pillow, ffmpeg on PATH. About 0.3 s per 1440x810 frame on a laptop CPU.
"""
import argparse, json, os, subprocess, time
import numpy as np, torch
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('model'); ap.add_argument('out')
ap.add_argument('--width', type=int, default=1440, help='frames are scaled to this width (height keeps the aspect)')
ap.add_argument('--threads', type=int, default=max(1, (os.cpu_count() or 4) - 1))
a = ap.parse_args()
torch.set_num_threads(a.threads)

info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', a.video]))['streams'][0]
W = a.width - a.width % 2
H = round(info['height'] * W / info['width']); H -= H % 2
for d in ('raw', 'cut'): os.makedirs(os.path.join(a.out, d), exist_ok=True)

p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
m = torch.jit.load(a.model).eval()
rec = [None] * 4; i = 0; t0 = time.time()
with torch.inference_mode():
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        img = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        x = torch.from_numpy(img.copy()).permute(2, 0, 1)[None].float() / 255
        if i == 0:  # warm the recurrent state on the first frame so frame 0 is not soft
            for _ in range(4): _, _, *rec = m(x, *rec, 0.25)
        fg, al, *rec = m(x, *rec, 0.25)
        o = torch.cat([fg, al], 1)[0].permute(1, 2, 0).mul(255).clamp(0, 255).byte().numpy()
        Image.fromarray(o, 'RGBA').save(os.path.join(a.out, 'cut', f'{i:04d}.webp'), quality=88, method=0)
        Image.fromarray(img).save(os.path.join(a.out, 'raw', f'{i:04d}.jpg'), quality=90)
        i += 1
        if i % 30 == 0: print(i, f'{time.time() - t0:.0f}s', flush=True)
print('done', i, 'frames', f'{W}x{H}')
