# Pictures: why the reel feels fast

Read this before the shot table. A version of a film with this skill was measured against the studied reel: same movement per frame, same amount of change per second. People still said the cuts were slow.
The numbers were right and the film was wrong, because **most cuts led back to the same view**: chest up, same wall, same desk. The camera moved, the picture did not change.

**A cut has to show a different picture.** The studied reel does it about every 1.7 s: dark wide seated, close, page at the lens, wide with legs, red paper, huge face with enlarged eyes, laptop from above, side of the chair, framed card, museum, room, neon.

## The rule

Between two neighbouring shots at least **two of these three** change:

1. **Subject size**: 118 px face in a wide room, 215 in a card, 330 to 460 chest up, 860 macro. Jump by a factor of 2 or more, never by a third.
2. **Place**: room, black, paper, studio, a table seen from above, a wall of pictures, the speaker's own screen.
3. **Colour**: dark, red, grey print, cool blue, white paper.

About every third shot has **no speaker** in it. That is what makes the face strong when it returns.

## Collect before you plan

Have 8 to 12 different pictures for 10 to 15 s before you write the table. With fewer, the film will repeat itself and no camera move hides that. Ask the person for the first three rows, they are worth more than anything made:

| Picture | Where it comes from |
|---|---|
| Other angles of the same talk: wide with legs, side, hands, over the shoulder | the person films them in 5 minutes. **This is the largest single step towards the reel's level** |
| Their work: stills, clips, product, finished videos | their folder |
| Their tools: screen, script, notebook, desk from above | screenshots, phone photos |
| Objects from the subject, one per idea | photo, own render, licensed stock |
| Places | made pictures, only ones that cannot be taken for a real event. List them as invented |

Only one frontal take? Then build the sizes from it with `anywhere()`: small behind a desk in a wide room, chest up on black, macro, grey print on colour. A macro needs a sharp take: a face of 860 px from a 1440 px wide video is already soft.

## Tempo

- Calm version, as in the studied reel: 1 to 2.5 s per shot.
- Fast version: 0.4 to 1 s, a new picture on nearly every second spoken word. Under 0.4 s only for a flash. One word or one short group per shot, so it can still be read.
- One longer shot (1 s or more) in the middle, where something is meant to be read. Without it speed turns into noise.
- Cut **on the word** that names the new picture, not on the pause before it. Then choose the start of the song with `scripts/song.py`, so that its hits meet the cuts.

## Joins that keep a fast film smooth

- **Fall out of a screen**: the shot is full frame, the camera backs off and it was a picture on a phone in someone's hand.
- **Same point**: a macro of an eye, cut, another eye at the same place on the screen.
- **Fly through**: the camera accelerates between hanging prints, the next colour takes over at the highest speed.
- **Biggest jump on "but" and "and the best part"**: from a macro straight to the whole room with the person small in it.
- Half of the joins are still carried by a thing, see `cuts.md`. In the fast version a plain cut on speed is fine between them.

## Blocks

```js
still(out, 'office_bg', 540, 960, 1240, { z: -260, bl: 4 });          // a picture from pics, 1240 px wide. bl = softness
anywhere(out, 556, 818, 118, { mul: [1.3, 1.25, 1.25], sat: .82 });   // the speaker: middle of the face at 556, 818, face 118 px wide
still(out, 'office_desk', 540, 960, 1240, { z: 60, bl: 1 });          // the desk hides where the take ends
anywhere(out, 560, 800, 560, { sat: 0, print: .8 }); floor(out, 1190, '#8c0010');   // no desk: a colour rises over the lower edge
```

A wide place needs two pictures: the room, and the desk in front as a cut-out. Match the light: a warm room needs a warm, darker speaker.

## Check

`python scripts/variety.py film.mp4 sheet.jpg` puts one frame per shot side by side. Do the same with the reference. Cover the words with your hand: can you still tell every neighbour apart at a glance? If not, change the picture, not the camera.
There is no score for this. Layout and colour differences were tried and did not separate the good film from the repetitive one.
