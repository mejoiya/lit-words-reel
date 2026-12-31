# Pictures: fast and still one film

Read this before the shot table. Two versions of a film with this skill failed in opposite ways:

1. Every cut led back to the same chest-up view. The camera moved a lot, people said **the cuts are slow**.
2. Then 16 unrelated pictures in 11 s: red office, blue office, studio, crowd, black. People said **the continuity is broken**.

The studied reel does neither. It changes the picture and keeps the world.

## What the reel does, counted

- **9 of its first 12 shots are in the same room**, with the same wall, chair, light and clothes. Only the size and the angle change: dark wide, close, page at the lens, wide with legs, huge face, side of the chair, framed card of the same room.
- It leaves the room three times: red paper, laptop, museum. The red paper is reached through a banknote that already hung in the room, and the PROOF sheet from the room comes back over the laptop before we return.
- **The camera keeps its direction through the cut.** Pull-out stays pull-out, a pan to the left stays a pan to the left: at 8 of 11 measured cuts. At two more the side before the cut is still. Only the deliberate plain jump cut drifts the other way.
- Both sides of a cut are soft for some frames, and her face stays near the same place on the screen.

## The rules

1. **One home.** Choose one room for the whole film. Every shot is in it, or was reached through a thing that is in it, and the next one goes home. At most a third of the shots are away, never two in a row in different places.
2. **Change the size, keep the place.** Jump by a factor of 1.6 or more: face 118 px in the whole room, 190 at the desk, 400 chest up, 620 close.
3. **A thing leads out and back.** Something hanging in the room comes to the lens, we are inside it, and it is still in the corner there. The sheet that covers the lens is the sheet that lies on the desk in the next shot.
4. **Nothing appears once.** Prints, sign, lamp, objects on the desk are there from the first shot and stay in their places. What pays off at the end is seen at the start: a sign that is off on the wall, then goes on.
5. **Same way through the cut.** `S.exit` and `S.enter` are both above 1 (forward) or both below 1 (falling back). If the direction has to change, it changes slowly inside a shot.
6. **Same light and colour.** One grade for all room shots. The accent colour comes from the things, not from new walls.
7. **Use no cut where a move will do.** Full-screen video, the camera falls back, and it is a print in the room. The room falls back, and it is a framed card.
8. The last shot returns to the framing of the first.

Tempo: 0.4 to 1.6 s per shot, about 1 s on average. The reel itself is at 1.7 s.

## Build the room once

One function draws the whole place around the speaker at any size, so every shot is the same set seen from nearer or farther. Give it points in the room picture, not on the screen:

```js
const room = (t, out, { fw, X, Y, on, dark, reels, back, front }) => {      // fw = width of the face on the screen, X, Y = where it is
  const s = fw / 150, b = s ** .82;                                         // the wall grows slower than the person: that is depth
  still(out, 'room_bg', X + (750 - 760) * b, Y + (1333 - 1108) * b, 1500 * b, { z: -260, bl: 2 });      // 760, 1108 = his face in the room picture, 150 wide
  /* sign on the wall, prints behind him */  anywhere(out, X, Y, fw);  /* desk in front, objects on it, prints near the lens */ };
```

- The desk picture hides where the take ends. Put the lower edge of the cut-out on the desk line in every shot, or the person floats.
- `at(x, y, z)` already keeps the size a thing has on the screen, whatever its depth. Do not correct for z a second time.
- To place something on the screen whatever the camera does: `sub(E3.place(KIT.camAt(KIT.S(), t), x, y, 150), { s: m })`. Use it for things at the lens and to match two shots at a cut.
- A made room is not where the person was. Say so in the credits. A real wide shot of the real room is always better.

## Material to ask for

The same talk from several angles (wide with legs, side, hands), 4 to 6 stills or clips of their work for the prints in the room, one page of their script, one thing that stands on their desk.

## Check

- `python scripts/variety.py film.mp4 sheet.jpg`: cover the words. Neighbours look different, **and** you would say at once that all of them are the same film in the same place.
- `python scripts/join.py film.mp4 joins.jpg 31,77,104`: ten frames round each cut and the camera direction on both sides. "Same way" below -0.3 with more than 1 % zoom on both sides is a break. The sheet decides, the number only points: flying objects and faces disturb it.
