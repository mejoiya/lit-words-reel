"""Voice + music for the film. The music sits under the voice, dips while someone speaks and comes up for the closing card.

  python mix.py <voice.wav|video> <music.mp3> <seconds of film> <out.wav> [--from 0] [--under -17] [--end 28.6]
--from: where in the song to start. --under: music level under the voice, in dB below it. --end: when the voice is over and the music may rise.
Writes about -14 LUFS with peaks under -1.5 dBFS. Adds no sound effects. Listen to it: this script measures, it cannot hear.
"""
import argparse, re, subprocess, wave
import numpy as np
a = argparse.ArgumentParser(); a.add_argument('voice'); a.add_argument('music'); a.add_argument('dur', type=float); a.add_argument('out'); a.add_argument('--from', dest='frm', type=float, default=0); a.add_argument('--under', type=float, default=-17); a.add_argument('--end', type=float); a = a.parse_args(); R = 48000; N = int(a.dur * R); end = a.end or a.dur
def rd(p, *o): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *o, '-i', p, '-vn', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float); y = np.zeros((N, 2)); y[:min(N, len(x))] = x[:N]; return y
v, m = rd(a.voice), rd(a.music, '-ss', str(a.frm)); loud = lambda x: np.sqrt((x[np.abs(x).max(1) > .01] ** 2).mean()) if np.abs(x).max() > .01 else 1e-6
h = R // 100; e = np.sqrt((v[:N // h * h] ** 2).mean(1).reshape(-1, h).mean(1)); e = np.convolve(e, np.ones(25) / 25, 'same'); sp = np.interp(np.arange(N), np.arange(len(e)) * h, np.clip(e / (loud(v) * .35), 0, 1)); t = np.arange(N) / R
g = loud(v) / loud(m) * 10 ** (a.under / 20) * (1.5 - .5 * sp); g = np.where(t > end, np.minimum(loud(v) / loud(m) * .8, g * (1 + 8 * (t - end))), g) * np.clip((a.dur - t) / .7, 0, 1); y = v + m * g[:, None]
def save(x): w = wave.open(a.out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def lufs(): s = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+)', s)[-1])
y *= .5 / np.abs(y).max(); save(y); y *= 10 ** ((-14 - lufs()) / 20); lim = 10 ** (-1.5 / 20); y = np.where(np.abs(y) > lim * .8, np.sign(y) * (lim * .8 + lim * .2 * np.tanh((np.abs(y) - lim * .8) / (lim * .2))), y); save(y); print(a.out, f'{a.dur:.2f} s, {lufs()} LUFS, peak {20 * np.log10(np.abs(y).max()):.1f} dBFS')
