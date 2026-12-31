"""Where should the song start so that its hits fall on the cuts?

  python song.py <song.mp3> <length of the film in s> <cut times in s, comma separated>

Tries every start point (steps of 0.02 s) and prints the best ones. Use the first number as the song start in mix.py. Takes a few seconds.
It measures onsets, it does not hear music: check that the start is not in the middle of a phrase.
"""
import subprocess, sys, numpy as np
R, H = 11025, 128; song, length = sys.argv[1], float(sys.argv[2]); cuts = np.array([float(x) for x in sys.argv[3].split(',')])
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', song, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
if len(x) / R < length + .5: sys.exit('The song is shorter than the film.')
n = (len(x) - 512) // H; w = np.hanning(512).astype(np.float32); V = np.lib.stride_tricks.sliding_window_view(x, 512)[::H][:n]
S = np.concatenate([np.log1p(30 * np.abs(np.fft.rfft(V[i:i + 4000] * w, axis=1))) for i in range(0, n, 4000)])
o = np.maximum(0, np.diff(S, axis=0)).mean(1); o = (o - o.mean()) / o.std(); om = np.maximum.reduce([o[:-2], o[1:-1], o[2:]])
c = np.cumsum(np.r_[0, x.astype(np.float64) ** 2]); rms = np.sqrt((c[H * np.arange(n) + 512] - c[H * np.arange(n)]) / 512)
s = np.arange(0, len(x) / R - length - .3, .02); I = np.minimum(((s[:, None] + cuts) * R / H).astype(int), len(om) - 1); hit = om[I]; loud = rms[I].mean(1) / rms.mean(); score = hit.mean(1) * np.clip(loud, .3, 1)
print(f'{len(cuts)} cuts. A random start puts {(hit > 1).sum(1).mean():.1f} of them on a hit.'); seen = []
for k in np.argsort(-score):
    if all(abs(s[k] - q) > .3 for q in seen): seen.append(s[k]); print(f'start {s[k]:7.2f} s   {(hit[k] > 1).sum()} on a hit   loudness {loud[k]:.2f} of the song average')
    if len(seen) == 5: break
