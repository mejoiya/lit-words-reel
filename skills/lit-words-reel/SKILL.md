---
name: lit-words-reel
description: >-
  Edit a talking-head video into a "lit words" reel: spoken words are lamps in the speaker's own room, and real things carry the cuts. Words arrive
  grey, switch on, throw warm light and curve round the body; one word per thought is deep red. A soft print swallows the lens and the next shot
  begins inside it, red paper tears in held steps, curled pages float while focus moves to the one that matters, the shot becomes a framed card,
  a neon sign lights the speaker. Smooth ease in and out, three depth planes, focus pulls. Built as code (WebGL2), rendered to a vertical MP4.
  Use it for glowing text on someone's talking video, "text lights up as I speak", "floating paper", "paper tear transition", "agency style
  reel", "smooth ease in ease out", "neon behind me", "lit words". Also to analyse, storyboard or fix such an edit. For one camera flying
  between words fixed in a room use pinned-type-reel; for a new invented world per sentence use small-worlds-reel. Not for plain subtitles.
---

# Lit words reel

One idea drives everything: **the word is a lamp, and the voice is the switch.** The speaker stays in their real room, so they stay believable.
The words light that room, so they seem to be in it.

The second idea holds the film together: **a thing carries every cut.** A print, a sheet, a figure, a frame enters the old shot early, soft at the lens, and the next shot begins inside it.
Lit words with plain cuts and flat rectangles are only half of this style, and people see at once that it is not the same.

The third idea gives it speed without breaking it: **every cut shows a different view of the same world.** The same view again feels slow, a new place at every cut destroys the continuity.

Read these when you reach the step that needs them:

| File | Read it |
|---|---|
| `references/psychology.md` | before planning: why the editor does each thing, the emotional arc, how to pick the red word and the graphic |
| `references/cuts.md` | **before the shot table**: every cut of the studied reel with its reason, what can carry a cut, depth and focus, paper, texture |
| `references/pictures.md` | **before the shot table**: fast and still one film: one home room, shot sizes, the way out and back, camera direction at cuts |
| `references/look.md` | before styling: fonts, sizes, colours, the glow with its measured falloff, light on the speaker |
| `references/motion.md` | before animating: how a letter switches on, camera easing, focus pulls, cuts, all measured |
| `references/build.md` | before touching code: setup, commands, every block with its options, known problems |

`template/film.js` is a 12 s film of the cut carriers. It runs without footage. Read it as the worked example.
**Never show it, or any drawn stand-in for a person, as a sample of the result.** Judge and show the style only on the person's own footage.

## Workflow

1. **Look at the take.** Size, frame rate, how much body shows, how light the wall is, where the hands go. Say early what this means for the result:
   a vertical take that shows the lap gives words the most room; a landscape chest-up take works with `floor: 1` and fewer curves.
2. **Get the words** with `transcribe.py`. Correct names and mixed-language spelling by hand, list the lines you are unsure of.
3. **Split the speech into shots**, one thought each, 1 to 3 seconds.
4. **Write the shot table before any code**, one row per shot:
   time | words | red word | feeling | where the words sit on the body | graphic that acts out the word | camera in or out, and why | **what carries the cut out of this shot, and why here** | what is near the lens | **subject size** | **home or away, and through which thing** | **camera direction at the cut**.
   The size changes from row to row, the room stays, the direction goes on. See `references/pictures.md`.
   Collect the objects first: ask for or find the speaker's own stills, pages, screens and tools. They become the prints, the sheets and the picture inside the tear. Ask for other camera angles too: wide, side, hands.
5. **Show the table to the person** if the material allows it. It is cheap to change here and expensive later.
6. **Cut the speaker out** with `matte.py`, track the head with `head.py`, relight the room with `room.py`, tear the paper with `tear.py`.
7. **Build one shot, look at it at full size, then the rest.** Copy `template/`, replace the shots.
8. **Look at every second frame** with `snap.mjs` and go through the checklist. One frame a second hides everything that matters.
   If there is a reference, put its frames and yours side by side: light, depth, paper, cut. Correct the largest difference first.
9. **Measure the light** with `glow.py` on a white word that stands on something dark.
10. **Render** with `render.mjs` as its own process, find the start of the song with `song.py`, mix with `mix.py`, measure with `check.py`.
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

14. **A thing carries the cut.** It is in the old shot 3 to 20 frames early and stays as soft foreground in the new one. At least half of the cuts have a carrier, and never the same one twice in a row.
15. **Three planes, always.** Soft room, sharp person, something very soft near the lens. Use `planes()`. A sharp wall right behind the person looks like a sticker on a photo.
16. **Focus is a pointer.** Once per film it leaves the face and lands on the thing that matters.
17. **Paper is bent, lit and printed.** Curl, moving band of light, shadow, small print. Tears happen in held steps with a flash, never as a smooth opening.
18. **Change the view, keep the world.** One room for the whole film, seen from different distances. Leave it only through a thing that is in it, at most every third shot, and go home after. The camera never turns round at a cut.
19. **Low-key room.** Darker than the raw footage, one direction of light, one warm lamp far behind. Without that there is nothing for the words to light.

## Checklist for the frames

- Each cut: can you name the thing that carries it and say in one sentence why it is there?
- `variety.py` sheet next to the one of the reference: are any two neighbours the same view? Is it still one place?
- `join.py` sheet: does the movement go on through every cut?
- Each shot: what is near the lens? Does it move faster than the person?
- No coloured or paper background empty for more than 10 frames.

- First 6 frames: is something already happening that makes a stranger ask a question?
- Every white word: is there a grey frame before the lit one, and does the light touch the wall or the clothes?
- Every word readable, in reading order, for at least 8 frames. No letter hidden behind the head unless the word is still clear.
- Eyes and mouth free, except for the 2 to 4 frames of a silhouette cut.
- Last 4 and first 6 frames of each cut: soft, then sharp, moving the same way.
- No bottom edge of the cut-out visible, no stray hard line in the air. If there is: a `table()` in front of it, `floor: 1`, or move `at` and `to`.
- No empty sign, half-open box or stray dot on any frame that stays longer than 3 frames.
- Text and faces stay out of the bottom 25 % and away from the buttons on the right of Instagram and TikTok.
- `glow.py`: near the letters about (95, 82, 54) at 5 px, about (19, 15, 7) at 33 px.
- `check.py`: no frozen frames. Calm version: about 20 to 30 % slow frames, sudden speed changes below 0.8 px. A fast version (0.4 to 1 s per shot) measures higher, about 1.6 px and under 5 % slow frames.
