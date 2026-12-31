"""Word-level transcript of the take, for timing captions and cuts.

  python transcribe.py <audio-or-video> <out_prefix> [--model small] [--lang hi]

Writes <out_prefix>.words.txt ("start end word" per line) and <out_prefix>.srt (one cue per sentence-ish chunk).
Needs faster-whisper. "small" is the sweet spot on CPU; "medium" can stall for many minutes on long Hindi takes.
For Hinglish, transcribe with --lang hi and then romanize the words by hand while you build the caption table:
automatic transcripts get names, brands and slang wrong, so always show the user the lines you are unsure of.
"""
import argparse
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--model', default='small'); ap.add_argument('--lang', default=None)
a = ap.parse_args()

def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{s:06.3f}'.replace('.', ',')

model = WhisperModel(a.model, device='cpu', compute_type='int8')
segs, info = model.transcribe(a.src, language=a.lang, word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
words = []
with open(a.out + '.words.txt', 'w', encoding='utf-8') as f:
    for s in segs:
        for w in s.words or []:
            words.append((w.start, w.end, w.word.strip()))
            f.write(f'{w.start:7.2f} {w.end:7.2f} {w.word.strip()}\n'); f.flush()
with open(a.out + '.srt', 'w', encoding='utf-8') as f:
    n, i = 0, 0
    while i < len(words):
        j = i
        while j + 1 < len(words) and words[j + 1][0] - words[j][1] < 0.45 and j - i < 6: j += 1
        n += 1
        f.write(f'{n}\n{ts(words[i][0])} --> {ts(words[j][1])}\n{" ".join(w[2] for w in words[i:j + 1])}\n\n')
        i = j + 1
print(len(words), 'words, language', info.language)
