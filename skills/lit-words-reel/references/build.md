# Build guide

## Setup, once per film

Needs Node 18+, Python 3.10+, ffmpeg on PATH and a computer with a graphics chip.

```bash
mkdir my-film && cd my-film
cp -r <skill>/template/* . && cp -r <skill>/scripts .
npm i playwright-core && npx playwright-core install chromium     # or have Chrome / Edge installed
pip install opencv-python numpy pillow torch faster-whisper       # torch only for the cut-out, faster-whisper only for the transcript
python scripts/tear.py assets                                     # torn paper, made from nothing, about 15 s. --color 0b3d2e for another colour
node scripts/snap.mjs build/demo.jpg 12 0:371:12                  # the example film: proves that the setup works
```

If the browser is not found, set `CHROME_PATH` to its executable. `ANGLE=gl` or `ANGLE=vulkan` helps when the picture is black on Linux.

## Steps

```bash
ffmpeg -i in.mov -r 30 take.mp4                                   # 30 fps first. Trim here too, then all times match
python scripts/transcribe.py take.mp4 build/take --lang en        # word times; then correct the words by hand
python scripts/matte.py take.mp4 rvm_mobilenetv3_fp32.torchscript assets --width 1080   # assets/raw/0000.jpg ..., assets/cut/0000.webp ...
python scripts/head.py assets/raw build/head.js                   # face position per frame
python scripts/room.py plate assets                               # the room without the speaker, relit -> assets/plate.jpg. Tripod shots only
python scripts/room.py cut assets build/head.js 0 300             # cut-outs graded to match -> assets/lit/. Start several parts at once
node scripts/snap.mjs build/check.jpg 20 0:240:2                  # frame numbers, not seconds. SCALE=.4 for a closer look, FAST=1 for drafts
node scripts/one.mjs 85 build/f85.png                             # one frame at full size
python scripts/glow.py build/f85.png 300,880,780,1010             # light round one white word on a dark place (x0,y0,x1,y1)
python scripts/song.py song.mp3 28.6 1.8,3.2,4.6                   # where the song should start so that its hits meet the cuts
python scripts/mix.py take.mp4 song.mp3 30.6 build/mix.wav --end 28.6
WAV=build/mix.wav node scripts/render.mjs 3 build/film.mp4        # start it as its own process
python scripts/check.py build/film.mp4 28.6                       # movement, frozen or black frames, loudness
python scripts/variety.py build/film.mp4 build/shots.jpg          # one frame per shot: is every cut a new picture?
python scripts/join.py build/film.mp4 build/joins.jpg 31,77,104      # does the movement go through the cuts?
python scripts/strip.py ref.mp4 out.jpg 0 60 2 10 216             # contact sheet of a video, to study a reference
```

- The cut-out model is `rvm_mobilenetv3_fp32.torchscript` from the releases of github.com/PeterL1n/RobustVideoMatting. Check its licence (GPL-3.0) for your use.
- `--width 1080` is for vertical takes. Use `--width 1440` or more for landscape.
- `render.mjs` options: `PAGE=other.html`, `FROM=700 BEFORE=start.mp4` renders only the end, `MAXTEMP=80` is gentler on a hot laptop.
- 12 s with footage rendered in under 2 minutes on a laptop graphics chip with 3 workers.

## The film file

```js
const name = f => String(f).padStart(4, '0');
film({ head: HEAD, size: [1080, 1920], frames: 900, total: 940,            // frames = frames with the speaker, total = length of the film
  plate: f => 'assets/plate.jpg', person: f => `assets/lit/${name(f)}.webp`,             // or raw/ and cut/ when the room is dark enough already
  pics: { still1: 'assets/still1.jpg', skin: 'assets/skin.jpg', tear0: 'assets/tear0.png' /* ... tear2, tearw0-2 */ } });   // used as KIT.img.still1
// landscape take that ends at the chest: size [1440, 810], fit: 1.55 (scale), top: 1 (bottom aligned), floor: 1 (camera never shows the lower edge), cx: 720 (centre column). Or fit: 1.34, top: .34 with a table()

shot(60, {}, S => {                                 // starts at frame 60, runs to the next shot. S.a, S.b = its start and end in seconds
  S.cam = [[S.a, { k: 1.6, at: B(0, 1), to: [540, 820] }], [S.b, { k: 1.1, at: B(0, 1.4), to: [540, 860] }]];
  S.enter = [8, 1.1]; S.exit = [8, .88];
  const a = say([['nobody', 2.05, { fill: INKRED, ent: 'inkl' }], ['stops', 2.42, { ent: 'swing' }]], { f: 'WM', size: 70 }, bowl(268, B(0, .05)), { gap: .3 });
  S.draw = (t, out) => scene(t, out, { back: [], fore: [a] });
});
```

**Places.** Screen pixels, 1080x1920, as seen by the rest camera (`k: 1`). `B(u, v)` is a point on the body in face widths from the centre of the face:
`B(0, .8)` chin, `B(0, 1.3)` collar, `B(-1.4, 1.7)` shoulder, `B(0, 3)` lap. Layouts made with `B` survive a change of footage; still look at them, since bodies differ.
`at(x, y, z)` is a frame there, z in pixels towards the lens. `sub(frame, { x, y, z, rx, ry, rz, s })` moves inside it, y points UP there. Order of painting is depth order.

**Camera.** Keys `[time, { k, at, to, yaw, pitch, roll }, ease]`: `k` zoom, `at` the point that matters, `to` where it lands on the screen.
Ease: `'cam'` (default), `'lin'` for holds, `'out'`, `'in'`, `'io'`.

**Shot options.** `S.push` drift · `S.enter`, `S.exit`, `S.focus` see motion.md · `S.busy = t => 40` more motion blur while things fly · `S.src = f => f + 20` other moment of the take · `nohim: 1` no footage ·
`S.fx = t => ({ vg, bar, ink, ball, fl, glow, amb, grain })`: vignette, black bars (0 to 1 of the closing), ink blots (0 to 1), last light, white flash, halo weights, room light.

## Blocks in kit.js

| Block | Call | Notes |
|---|---|---|
| Whole picture | `scene(t, out, { back, fore, grade: { sat, mul, dot }, light, sil })` | `back` is hidden by the speaker, `fore` is in front. `grade` never touches the words. `sil: [[0, 2, RED, 0, .5], [2, 5, '#ffffff', 2.2]]` = frames of this shot, colour, white light, red light |
| Whole picture in three depths | `planes(t, out, { back, fore, near, grade, light, sil, rim, bg })` | **the normal choice.** Room far behind and always soft, speaker, things at the lens. Needs `plate.jpg` without the speaker |
| Any picture, speaker at any size, hidden lower edge | `still(out, key, x, y, w, {...})`, `anywhere(out, x, y, faceWidth, {...})`, `floor(out, y, colour)` | for shots in other places and sizes, see pictures.md. They push into `out` themselves |
| Focus | camera keys `fz` (z that is sharp), `ap` (how soft the rest is, 46 normal, 64 strong) | move `fz` to the z of a `present()` sheet |
| Bent paper | `page(texture, w, h, frame, { R, spec, sw, sp, bl })` returns pictures: `out.push(...page(...))` | `R` radius of the curl, `spec` where the band of light is (-1 to 1) |
| Line of words | `say([[word, time, style?], ...], style, path, { gap, al, z, shadow, em })` | style: `f` font, `size`, `fill`, `ent`, `track`, `lit` |
| Paths | `line(x, y, degrees)`, `halo(R, centre, midDegrees)`, `bowl(R, centre, midDegrees)`, `chain([[x, y, scale, z], ...])` | middle 0 = top of a halo, bottom of a bowl |
| One word | `put(word, x, y, time, { ...style, r, z, al, t1 })` | `t1` gone at |
| Stack | `stack([[word, time, style, dx], ...], x, y, { z, lead })` | lines overlap like stickers. Top to bottom in speaking order |
| Key word | `tall(word, x, y, time, { w, h, skew, keep, gap, edge })` | in `back` it stands behind the head |
| Free picture | `out.push({ ...pic(texture, w, h, frame), em: [r, g, b], tint, a, bl })` | `em` = light it gives off. Make textures once: `once('name', () => tex(paint(w, h, q => {...})))` |

## Blocks in props.js

| Block | Call |
|---|---|
| Print swallows the lens, and lets go again | `swallow(tex, w, h, t, S.b, out)` last in `near`; next shot `retreat(tex, w, h, t, S.a, out)` last |
| Paper that tears | `rip(t, [t1, t2, t3], (t, o) => {picture behind}, out, { word, at, size, ghosts })` and `S.fx = t => ripFx(t, [t1, t2, t3])`. It fills the frame, no `planes()` around it |
| Loose sheets | `adrift(tex, w, h, t, t0, x, y, z, rz, ry, phase, out)` |
| The sheet to be read | `present(tex, w, h, t, t0, seconds, [x0, y0], [x1, y1, z], out)` |
| Shot becomes a card | `card(x, y, w, h, out, { ghost })` last in `fore`; words go in `near` |
| Table edge, warm lamp | `table(y, [[picture, x, y, w, h, skew, turn], ...], out)`, `bokeh(x, y, r, out)` |
| Strokes by the head | `ticks(t, t0, x, y, out)` |
| Selection box, hit, sparks | `selbox(t, t0, cx, cy, w, h, out)`, `flashword(word, x, y, t, t0, style, out)`, `sparks(t, t0, x, y, out, { a })` |
| Light sign | `sign(word, x, y, t, t0, { size }, out)` |
| Brush stroke | `swoosh(t, t0, seconds, [[x, y], ...], out)` |
| Enlarged eyes and mouth | `tiles(t, t0, out, { l, r, m })` needs the real frames as `plate`, they are cut from it |
| Paper | `sheet(t, t0, seconds, texture, from, to, out, { w, r1 })` |
| Splinters | `shatter(t, t0, x, y, w, h, out)` |
| Neon sign behind | `neon(key, w, h, x, y, t, t0, (q, w, h) => {...}, out)` with `light: neonOn(t, t0)` in `scene()` |
| Framed picture | `field(x, y, w, h, out)` |
| Last light | `S.fx = t => ({ ball: flyball(t, t0, seconds, from, topY, to) })` |

## Problems seen before

| Symptom | Cause and fix |
|---|---|
| Cuts feel slow although the numbers match the reference | neighbouring shots show the same view. Run `variety.py`, change the size of the person or go through an object. Read pictures.md |
| The film falls apart into single pictures | too many places, objects that appear once, camera turning round at cuts. One room function for all shots, see pictures.md; check with `join.py` |
| Straight line where the body ends | `floor()` in the background colour, starting about 340 px above the line, or a desk in front |
| Printed text and spoken word lie over each other on a page | leave the printed lines out where the spoken words land |
| It looks like captions on a video | no carriers, no near plane, room too bright. Read cuts.md, use `planes()` and `room.py` |
| Word at the edge is cut only in some frames | the camera zooms during the shot. Check first, middle and last frames; keep words between x 60 and 1020 at the closest zoom |
| Words vanish behind the table or the bars | they are earlier in `fore` than `table()`, or the bars closed over them. Table first, words that come after the bars between y 460 and 1460 |
| Page is only white | band of light sits on the words: end `spec` near .2, lower `sp` |
| Wall behind the speaker smeared | the speaker covered it all the time. It is soft in `planes()`; if it still shows, put a print or word there |
| Letters look foggy | too much glow, or `lit` above 1 for a whole shot. Lower `GLOW`, check with `glow.py` |
| White word cannot be read | pale wall or white clothes: `grade: { mul: [.8, .8, .8] }`, or move it onto hair or shadow |
| The body ends in the air | take ends at the chest: `top: 1, floor: 1`, keep `k` at 1 or more |
| Enlarged eyes show wall | `plate` is an empty room picture. Use the raw frames |
| First letters missing | word starts outside the frame while the camera is close. Check frames 0 to 15 of the shot, not only the settled ones |
| "turn" reads "tum" | tight letters on a curve: `track: .04` or a bigger radius |
| Line reads in the wrong order | stack runs upwards, or a behind-the-head word comes first. Top to bottom, left to right |
| Red word disappears in the dark | red has no light. Give it a lighter place, or use `tall()` with its white edge |
| Camera feels stiff | two keys with `'lin'`, or keys too close together. Use one long `'cam'` move per shot |
| A picture jumps at the cut | `exit` and `enter` go in opposite directions |
| A letter is missing or cut | word wider than 8000 px in the texture: lower `size` |
| `missing assets/...` | a file name in `film()` does not exist |
| Black picture | WebGL2 missing: check `CHROME_PATH`, `ANGLE` |
| Render stops with the agent session | it was started as a child job. Start it detached (`Start-Process` on Windows, `nohup` or `setsid` elsewhere) |
