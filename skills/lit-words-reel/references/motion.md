# Motion

Everything runs at 30 fps. Measured on the studied reel.

## How a word arrives

| `ent` | What happens | Used for |
|---|---|---|
| `lamp` (default for white) | the whole word: grey 50 % for 2 frames, 75 % on the third, then full white with its halo. Brightness of "what": 108, 140, 195, 248 | most white words |
| `swing` | letter by letter, about 1.3 frames apart: each starts turned about 38 degrees and low, turns upright in 4 to 5 frames with a small lean the other way, lights up on the way | words that are stretched when spoken |
| `ink` | whole word, 3 to 4 frames from soft and dark to solid. No light | red words |
| `inkl` | the same letter by letter | red words on a curve |
| `pop` | big to normal in a few frames | `!!`, marks |
| `tall()` | per letter grey, light grey, white, pink, red, about 1.6 to 2 frames apart, leaves a white edge on the left and top | the key word |
| `tall({ keep: 1 })` then `tall()` | the word stays white and lights the room for about 6 to 14 frames, then red runs through it | the word the film turns on |

Start a word at the spoken time or up to 0.1 s before it, never after it.
No bounce and no overshoot in position. The only thing that overshoots is brightness.
Words stay once they are there. They leave with the cut, not one by one.

## Camera

Speed curve of every move: soft start, fastest at 35 to 40 % of the way, then a long settle that never reaches zero. That is ease `'cam'`, the default.

| Move | Size | Length | Fastest |
|---|---|---|---|
| Opening pull-out | x0.56 | 48 frames | 3.7 % per frame |
| Pull-out from the enlarged face | x0.51 | 69 frames | 2.3 % |
| Pull-out for a promise | x0.51 | about 80 frames | 4.2 % |
| Push into a word | x1.79 | about 70 frames | words near the lens fly past it |
| Pan from one word to the next inside a shot | | | 36 px per frame |

Picture movement over the whole film: median 1.13 px per frame at 180 px width, only 19 % slow frames, sudden speed changes 0.77 px (90th percentile).
`check.py` prints the same numbers for your film. The drift between the moves is `S.push` (zoom per second, default .055).

## Cuts

- **Speed goes through.** `S.exit = [8, 1.2]` speeds up during the last 8 frames, `S.enter = [8, .9]` starts the next shot with leftover speed. Keep the direction: push into push, pull into pull.
  In the strongest one the zoom goes from 1 % to 6.8 % per frame in the last 14 frames.
- **Focus pull.** The first 5 to 6 frames after a cut go from soft to sharp, the last 2 to 4 frames get soft. `S.focus = [px in, frames, px out]`, default `[13, 7, 7]`.
- **Silhouette cut.** The speaker is a flat red figure for 2 frames, then a white glowing one for 2 to 4, then the new shot. `sil` in `scene()`. First frames of the film and one more time.
- **Hit.** The word flashes red, the picture gets 3 frames of soft white, sparks leave the corner. `flashword`, `S.fx fl`, `sparks`.
- **Carried by an object**: print, tearing paper, sheet, card. See [cuts.md](cuts.md); this is the most important kind.
- **Plain cut** with the focus pull: all others.

Shots in the studied reel last 0.9 to 3 s, average about 1.8 s. Cuts follow the sentence; no steady beat was found under them.

## Paper in motion

- A sheet turns about 50 degrees a second and sways 14 degrees round it; each sheet with its own phase. Near sheets move faster on screen by themselves because of the depth.
- The sheet to be read: 28 frames from edge-on and tightly curled to nearly flat, soft start and long settle, then a drift of 1 to 2 degrees.
- The print at the lens: it starts slowly 19 frames before the cut and is fastest on the cut (`E.in2`), then backs off in 24 frames with a long settle (`E.out3`).
- Rips: three held states, 10 to 14 frames each, each with a flash of 3 to 4 frames. Put each on a spoken word.
- Black bars close in 18 frames and are closed before the page can be read.

## Graphics

- `selbox`: one dot, two dots, four corners, then the box opens. 12 frames. The box is there before the word: it announces it.
- `sign`: a tube of light opens in height in 5 frames, the red word appears in it 3 frames later.
- `tiles`: left eye, right eye, mouth, 2 to 5 frames apart, from small to big, they stay glued to the face.
- `ticks`: hand-cut strokes by the head, redrawn every 4 frames so they boil.
- `neon`: off, on, off, on in 8 frames; the speaker is lit 5 frames after the first flicker.
- Ending: black blots grow over the picture for 8 to 18 frames, a small light jumps out of it, falls, and becomes the name.
