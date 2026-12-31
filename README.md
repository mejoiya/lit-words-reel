# lit-words-reel

**A Claude skill that turns the words of your talking video into lamps, and lets real things carry the cuts.** Each word stands there grey for a moment, switches on with your voice and throws warm light on your room.
A print drifts in and swallows the lens, paper tears open, pages float and the focus lands on the one that matters, the shot becomes a framed card.

You give Claude your clip. It plans the edit, writes it as code (a WebGL page), checks the frames and renders a vertical MP4.

![Demo: a print swallows the lens, red paper tears open, curled pages float and one comes into focus, the shot becomes a card, a neon lamp goes on](docs/demo.gif)

<sub>The demo film that ships with the skill. It has no speaker, only the pieces that carry the cuts; with your clip you stand between the wall and the words. The GIF has fewer colours and frames than the real render.</sub>

![Storyboard of the demo film](docs/storyboard.jpg)

## What makes the style work

- **Light, not blur.** The letters stay sharp. The halo turns from cream to amber, dies off within 35 pixels, and falls on the room behind it.
- **A thing carries every cut.** It is in the old shot before the cut and stays in the new one. Each cut has a reason you can say in one sentence: [cuts.md](skills/lit-words-reel/references/cuts.md).
- **New view, same world.** Every cut changes the distance, but the room, its light and the things in it stay, and the camera keeps its direction: [pictures.md](skills/lit-words-reel/references/pictures.md).
- **Paper you believe.** Bent, with light running over it, small print, torn fibre. The tear happens in held steps.
- **Three depths and a moving focus.** Soft room, sharp speaker, something at the lens.
- **Grey, then on.** Two or three dull frames before the light. That is the whole trick behind "it lights up as I speak".
- **A heavy, soft camera.** Slow start, fastest at 40 % of the way, a long settle, and the speed goes through the cuts together with a focus pull.
- **Your real room.** Not replaced, only relit: darker, with light from one side.
- **Graphics that mean something.** "Logo" is selected like a file, "people" is a shop sign, "proof" is a sheet of paper.

The reasoning is in [psychology.md](skills/lit-words-reel/references/psychology.md), the measured numbers are in
[motion.md](skills/lit-words-reel/references/motion.md) and [look.md](skills/lit-words-reel/references/look.md).

## Install

**Claude Code, as a plugin**

```
/plugin marketplace add mejoiya/lit-words-reel
/plugin install lit-words-reel@lit-words-reel
```

**Claude Code, as a plain skill:** copy `skills/lit-words-reel` into `~/.claude/skills/`.

**Claude app:** zip the folder `skills/lit-words-reel` and upload it where the app lets you add skills.
Planning, scripts and code work there. The final render needs a computer with a graphics chip, so run that part in Claude Code.

## Use

> Edit this video in the lit words style: `take.mp4`

> Here is my script. Plan a lit words reel: the shots, the red words, the graphics and where each word sits on my body.

## What you need for rendering

Node 18+, Python 3.10+, ffmpeg, Chrome, Edge or Playwright's Chromium, and a graphics chip. Cutting out the speaker uses
[Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting), which you download yourself (GPL-3.0). Tested on Windows 11 only.

Best footage: vertical, sitting, head to lap in frame, a wall that is not white, steady camera. Landscape chest-up takes work too, with less room for words.

## What's inside

```
skills/lit-words-reel/
  SKILL.md                    workflow, the rules that decide whether it works, checklist
  references/cuts.md          every cut of the studied reel and its reason, cut carriers, depth, paper, texture
  references/pictures.md      fast and still one film: one room, shot sizes, ways out and back, direction at cuts
  references/psychology.md    why each thing is there; choosing red words, graphics and light levels
  references/look.md          type, curves, colour, the measured glow
  references/motion.md        how a word switches on, camera curve, cuts, graphics
  references/build.md         setup, commands, every building block, troubleshooting
  template/                   engine.js (renderer with a light layer), kit.js (blocks), props.js (graphics), film.js (demo film), free fonts
  scripts/                    transcript, cut-out, room light, torn paper, head tracking, song start, shot sheet, frame checks, glow meter, render, sound mix, measuring
```

Sister styles: [pinned-type-reel](https://github.com/mejoiya/pinned-type-reel) (one camera flying between words fixed in a room) and
[small-worlds-reel](https://github.com/mejoiya/small-worlds-reel) (a new small world for every sentence).

## Licence

MIT. The fonts Poppins, Anton, Lobster Two and Allison are under the SIL Open Font License 1.1.
The style was learned by studying a published reel; none of its footage, artwork or sound is included here.
