# Look

Numbers are measured on a published reel at 1080x1920. "Closest" means: best match among free fonts, the original font is not known.

## Type

| Role | Font in the template | Use | Cap height |
|---|---|---|---|
| `WM` white words | Poppins Medium (closest, shape overlap about .81) | the sentence, lower case | 75 to 95 px, near the lens up to 160 |
| `WX` red words | Poppins ExtraBold (closest, about .89) | the point | 90 to 115, one huge at 260 |
| `TC` key word | Anton, squeezed and leaning; `tall()` (style match only) | one or two words the film is about | 220 to 450 |
| `SC` thick script | Lobster Two Bold Italic (style match only) | you, that, so | 100 to 130 |
| `SG` thin signature | Allison (style match only) | one personal word | 200+ font size |

Devanagari needs its own font (for example Baloo 2 or Mukta): add an `@font-face` and pass `f`. Letters that join must be animated as one word: `ent: 'lamp'`.
Lines overlap a little, like stickers. Baselines tilt 3 to 8 degrees or follow a curve. No capitals at the start of a sentence unless it is a key word.

## Curves on the body

Radii in the studied reel: smile round the chest about 270 px, ring round the lap 383 to 394 px, a nearly straight arm line about 1270 px.
`bowl()` = smile under something, `halo()` = over the head, `line()` = tilted line, `chain()` = free line through body points.
Keep the letters upright enough to read: use the lower half of a ring for text, not its sides past about 75 degrees.

## Colour

| | |
|---|---|
| White word, lit | `#f8f4ed` cream |
| White word, not lit yet | 50 to 60 % grey |
| Red ink | `#a3000f`, on dark parts it reads as `#87000e` |
| Red right after a hit | `#dd1c33`, settles to `#ac0817` |
| Dimmed room | saturation 0, brightness about 50 to 60 %, fine print dots, words keep their colour |

Another brand colour: set `window.LOOK = { RED: '#0b6e4f', INKRED: '#0f9468' }` in `index.html`. Keep it deep, a light accent competes with the lamps.
`HALO: [.45, .75, 1]` makes the light cold. Warm is the point of this style, so change it only for a reason.

## The glow

Halo brightness by distance from a white letter on black (RGB):

| px | 3 | 5 | 9 | 14 | 21 | 33 | 50 | 75 |
|---|---|---|---|---|---|---|---|---|
| R | 149 | 95 | 77 | 60 | 37 | 19 | 11 | 8 |
| G | 138 | 82 | 63 | 46 | 28 | 15 | 9 | 7 |
| B | 116 | 54 | 35 | 23 | 13 | 7 | 4 | 6 |

- It starts neutral and turns amber. A halo in one flat colour looks like an outer-glow preset.
- Most of it is gone after 35 px. That is why the letters stay sharp.
- On a white shirt there is no halo at all, a soft dark shadow holds the word instead. The engine does both by itself.
- Words that are hit, near the lens or switched on as key words are 2 to 4 times brighter for some frames, and then the light reaches the whole room.

How the engine does it: every picture also writes how much light it gives off (`em`) into a second layer. That layer is blurred at three sizes and added in linear light, with the room lit by the widest one.
A person standing in front of a word hides its light, and defocus blurs the light too. `GLOW` in `engine.js` holds the three weights, `S.fx = t => ({ glow, amb })` changes them for one shot.
Check with `glow.py`: the template gives 104, 77, 53, 37, 25, 16 (R) at 5, 9, 14, 21, 33 and 50 px.

## The room

Measured by eye on the studied reel: the room is about two stops darker than normal footage, shadows go to teal, skin stays warm, and light comes from one side. `room.py` does this: it takes the wall from the take itself,
removes the speaker, puts slanted window light on it and grades the cut-outs to match (`lit/`). It is the speaker's real room with other light, so list it in the credits.
Before the hand-over compare one frame with the original take: the face must be the same face, only darker.

## Light on the speaker

`light` in `scene()` (0 to 1) darkens the picture a little and draws a warm rim on the cut-out. Use it with `neon()` or any lamp behind the speaker.

## Footage

Best: vertical 4K, the speaker sitting, head to lap in frame, wall in a middle or dark tone with something on it, both hands visible, steady camera.
Zooming out past the frame shows the footage mirrored. That works with walls, not with doors or faces near the edge.
A landscape chest-up take works with `fit: 1.34, top: .34` and a `table()` in every shot.
