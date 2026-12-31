# Cuts: what carries the eye over, and why there

Read this before planning. In this style a cut is not a place where one picture stops. **A thing carries it**: a print, a sheet, a figure, a frame. Text alone never makes a cut.

## Every cut of the studied reel (33 s, 30 fps)

| Frame | From -> to | What carries it | Why the editor cuts here |
|---|---|---|---|
| 5 | red figure -> white figure -> her | the silhouette: 2 to 3 frames red, 2 to 3 white, her shape never moves | an alarm before the first word. The viewer has a question before there is an answer |
| 54 | dark room -> selection box | speed goes through, focus pulls soft and sharp | the sentence is over, the blow comes in a new, tighter frame |
| 97 | close -> wide | a sideways smear; **the sheets are already in the air in the first frame** | "they care about..." The answer must feel as if it was there all the time |
| 137 | the page -> her | focus has landed on the page, black bars have closed, then 2 frames red figure, 1 frame white | the word has been read. The figure from second 0 returns: same alarm, now with the answer |
| 169 | room -> red paper | a very soft banknote hangs at the lens for 3 frames, swallows the frame, and on the paper it backs off into the corner | the only way out of the real room is through the thing she talks about: money |
| 179-191 | inside the paper | the paper tears in three held steps | the paper is the company's surface. Something ugly is under it |
| 214 | paper -> huge face | direct, on speed | after a picture of waste the face must be close and honest. "Showing you" |
| 287 | face -> laptop | pull-out continues; the PROOF sheet comes back, very soft, at the bottom of the lens | "evidence" is the same thing as "proof". The object says it, she does not have to |
| 344 | laptop -> her | lands beside her and pans onto her | the camera looks for the person: "that you're real" |
| 396 | her -> framed card | the shot itself shrinks into a printed card; blurred camera gear slides away and uncovers her | behind the scenes = proof that you can trust what you see |
| 448 | card -> museum | the push goes on | a famous picture with sunglasses and money: loud, and still proves nothing |
| 538 | museum -> room | the push reaches 6.8 % per frame, lands off-centre and pans back | the noise is over, home |
| 617 | jump cut in the same framing | nothing, on a breath | honesty. One plain cut makes the others look intended |
| 722 | her -> black | black blots eat the picture, one light jumps out | the last lamp becomes the name |

## The three rules behind it

1. **Next picture's object enters the old shot first.** 3 to 20 frames early, at the lens, so soft that nobody reads it. The eye has met it before the cut, so the cut feels like getting closer and not like a change.
2. **It leaves the way it came.** After the cut it lets go of the lens and stays in a corner as foreground. Never let it vanish.
3. **An object may come back.** The sheet that carried "proof" returns under "evidence". Repeating an object is an argument without a sentence.

## Carriers and when to use them

| Carrier | Use it when | Block |
|---|---|---|
| Print or note swallows the lens | the talk leaves the room for a story, a cost, an example | `swallow()` at the end of the shot, `retreat()` at the start of the next, same picture |
| Paper that tears | something hidden is shown; before / behind / the truth | `rip()` + `ripFx()`, one rip per spoken word |
| Loose sheets, focus lands on one | a word deserves to be read as print, not as a caption | `adrift()` x4, `present()`, camera `fz` |
| Bars close, red and white figure | end of a thought, right after the word was read. Twice per film at most | `S.fx bar`, `sil` |
| Shot becomes a framed card | you show how it was made, who is behind it | `card()`; gear in front of it slides away |
| Speed through the cut | two halves of one thought | `S.exit`, `S.enter`, same direction |
| Focus pull only | next step of the same thought | `S.focus` |
| Nothing | once, on a breath | - |

**Choose the object from the speaker's own subject**: their product shots, pages of their script, their screen, their tools, stills of their own work. A dollar bill in a film that is not about money is decoration.
Never the same carrier twice in a row. If you cannot say in one sentence why the cut is there, take it out.

## Three planes

The room (z about -620), the person (0) and things near the lens (170 to 650) are separate layers, and the camera moves through them. That is why a flat wall looks like a place.

- The room is always soft. Never sharp, not even in a wide shot.
- Something near the lens in most shots: a table edge, gear, a ring of words seen from its back, a sheet. Very soft.
- **Focus is a pointer.** It is on the person nearly always. When it moves, the thing it lands on is the message. While it is on the page the face goes soft, on purpose, for about a second.

```js
S.cam = [[T, { k: .92, fz: 12, ap: 46 }], [T + F(16), { k: .98, fz: 12, ap: 50 }, 'lin'], [T + F(40), { k: 1.22, fz: 330, ap: 64 }]];   // fz = z that is sharp, ap = how soft the rest gets
S.draw = (t, out) => planes(t, out, { back: [...], fore: [...], near: [...] });                                                          // back: behind the person, near: at the lens
```

## Paper

What makes a sheet real, in order of importance:

1. It is **bent** round a cylinder. A flat rectangle that turns is a card in a slide show.
2. A soft **band of light** runs over it while it turns. Then the band moves on, away from the words.
3. It has a shadow, a back side, and small print: a header line, a red rule, a page mark. The big word is tall and black, and a wide red word is printed across it.
4. It never stands completely still, but it stays for at least 25 frames once it can be read.

Torn paper: white fibre core between the coloured skin and the hole, shadow in the hole, raised curls at two or three places. **It moves in held steps** (crack, 10 frames; half open, 10 frames; open), with a flash of 3 to 4 frames on
every rip and a small jump of the sheet. A smooth opening looks like a curtain. A word that lies over the edge is white on the fibre and red on the skin, so the word is printed on the paper and not above it.

## Texture

- Print dots (`dot` in `grade`, `print` on a picture) mean "this is a printed thing": the grey room, the picture inside the tear, the card. Not over the normal shots.
- Dark ghost words in the paper, half cut off by the frame. They fill the space with the subject and are not meant to be read.
- Fine grain over everything, already in the engine.
- Text takes on what is under it: white on dark, dark thin script on white paper or a bright screen.
