---
name: lit-words-reel
description: >-
  Edit a talking-head video into a "lit words" reel: the spoken words are lamps in the speaker's own room. Each word arrives
  grey, switches on, throws warm light on the room and the body, and curves round the head, chest or lap. One word per sentence
  is deep red. The camera drifts all the time with soft ease in and ease out, cuts pull focus, and small hand-made graphics
  (selection box, light sign, enlarged eyes, flying paper, neon logo) act out the meaning. Real footage plus text, almost no b-roll.
  Built as code (WebGL2 page) and rendered to a vertical MP4. Use it whenever someone wants glowing or lit text on their own talking video:
  "make the words glow", "text that lights up as I speak", "smooth ease in ease out text animation", "warm glowing captions around my body",
  "red and white words", "silhouette flash cuts", "neon logo behind me", "edit it like the lit words reel", "premium agency text edit in my real room".
  Also use it to analyse such a reel, to storyboard this edit from a script, or to fix one whose text pops, whose glow looks cheap or whose camera
  feels stiff. If words should stand fixed in a room and one camera flies between them, use pinned-type-reel. If every sentence needs a new
  invented place, use small-worlds-reel. Not for plain subtitles, not for films without a speaker.
---

# Lit words reel

One idea drives everything: **the word is a lamp, and the voice is the switch.** The speaker stays in their real room, so they stay believable.
The words are the only thing that is staged, and because they light the room they seem to be in it.

Read these when you reach the step that needs them:

| File | Read it |
|---|---|
| `references/psychology.md` | before planning: why the editor does each thing, the emotional arc, how to pick the red word and the graphic |
| `references/look.md` | before styling: fonts, sizes, colours, the glow with its measured falloff, light on the speaker |
| `references/motion.md` | before animating: how a letter switches on, camera easing, focus pulls, cuts, all measured |
| `references/build.md` | before touching code: setup, commands, every block with its options, known problems |

`template/film.js` is a 15 s film that uses nearly every block once and runs without footage. Read it as the worked example.

## Workflow

1. **Look at the take.** Size, frame rate, how much body shows, how light the wall is, where the hands go. Say early what this means for the result:
   a vertical take that shows the lap gives words the most room; a landscape chest-up take works with `floor: 1` and fewer curves.
2. **Get the words** with `transcribe.py`. Correct names and mixed-language spelling by hand, list the lines you are unsure of.
3. **Split the speech into shots**, one thought each, 1 to 3 seconds.
4. **Write the shot table before any code**, one row per shot:
   time | words | red word | feeling | where the words sit on the body | graphic that acts out the word | camera in or out, and why | cut.
5. **Show the table to the person** if the material allows it. It is cheap to change here and expensive later.
6. **Cut the speaker out** with `matte.py`, track the head with `head.py`.
7. **Build one shot, look at it at full size, then the rest.** Copy `template/`, replace the shots.
8. **Look at every second frame** with `snap.mjs` and go through the checklist. One frame a second hides everything that matters.
9. **Measure the light** with `glow.py` on a white word that stands on something dark.
10. **Render** with `render.mjs` as its own process, mix with `mix.py`, measure with `check.py`.
11. **Hand over** a version with music and a voice-only version, and list everything invented (signs, papers, numbers, logo).
    Say plainly that the sound was measured and not heard.

## Rules that decide whether it works

1. **Grey, then lit.** A white word is grey for 2 to 3 frames, then full white, and its halo comes with or just after the white.
   A fade from transparent looks like a subtitle. This small delay is what makes it a lamp.
2. **Glow is light, not blur.** The core is cream and sharp. The halo is narrow, turns amber with distance, falls off fast, and lights the footage behind it.
   If the letters look soft or the whole word looks foggy, there is too much.
3. **White glows, red does not.** White carries the sentence, red carries the argument. Red is printed ink: a dark soft shadow, no halo.
   Exception: a red word that is *hit* bursts with red light for about 6 frames, then calms down. Once or twice per film.
4. **One red word per thought.** Read only the red words in order: they must tell the story.
5. **The camera never rests and never jerks.** Every move starts softly, is fastest at about 40 % of its way and settles for a long time into a drift.
   No linear moves, no stops, no bounce.
6. **Moves go through the cut.** Speed up in the last 8 frames, arrive with the leftover speed. Pull focus: 2 to 4 soft frames before, 5 to 6 after.
7. **The body is the layout.** Smile curve under the chin, halo over the hair, ring round the lap, stack on the chest. Use `B(u, v)`, never loose screen positions.
   Words go behind the head and in front of the hands, so they share the room with the speaker.
8. **A graphic acts out its word or it goes.** "Logo" gets a selection box because that is where logos are made. A sparkle that means nothing makes it cheap.
9. **Light and dark follow the feeling.** The room goes black and white where the truth hurts, and comes back in colour with the answer.
10. **Loud every 3 to 5 seconds, quiet in between.** Silhouette flash, light burst and neon are events. Never two in a row.
11. **Light walls need help.** Lamps do not show on white. Darken the footage (`grade: { mul: [.8, .8, .8] }`) or place the words on hair, clothes or shadow.
12. **No invented sound effects.** Voice and music only, unless the person asks.
13. **People stay themselves.** Enlarged eyes and mouth are crops of the same frame. Do not change a real face or put words in someone's mouth.

## Checklist for the frames

- First 6 frames: is something already happening that makes a stranger ask a question?
- Every white word: is there a grey frame before the lit one, and does the light touch the wall or the clothes?
- Every word readable, in reading order, for at least 8 frames. No letter hidden behind the head unless the word is still clear.
- Eyes and mouth free, except for the 2 to 4 frames of a silhouette cut.
- Last 4 and first 6 frames of each cut: soft, then sharp, moving the same way.
- No bottom edge of the cut-out visible, no stray hard line in the air. If there is: `floor: 1`, or move `at` and `to`.
- No empty sign, half-open box or stray dot on any frame that stays longer than 3 frames.
- Text and faces stay out of the bottom 25 % and away from the buttons on the right of Instagram and TikTok.
- `glow.py`: near the letters about (95, 82, 54) at 5 px, about (19, 15, 7) at 33 px.
- `check.py`: about 20 to 30 % slow frames, sudden speed changes below 0.8 px, no frozen frames.
