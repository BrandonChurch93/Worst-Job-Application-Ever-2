# Reference round 11: the boss, its second stage, the wrecked arena, the finishing blast, the pinball riot

Drafts. Nothing here is approved and nothing here is an approved picture until Brandon picks. Made on 2026-11-30 between 3:21 AM and 3:37 AM Mountain Time by the Reference Artist, on branch `agent/c8s-refs` (base `agent/trial-p18`, commit ee2da368). These are pictures the helpers build against, not picks.

## What was asked

The Builder's brief for draft round 11: five subjects, two clearly different options each (A and B), each a 1920 by 1080 frame as the film would show it.

1. BOSS: the boss standing over the hurt arrow (plan section C, beats "crawl" and "hold" in section B).
2. STAGE2: the boss in its second stage, shield and wings thrown off, the core white hot (sections B and C).
3. ARENA: the arena late in the fight, wrecked, with lava in the seams, geysers, tilted slabs and broken pillars (section D), under a storm sky (section F).
4. BLAST: the finishing blast with the ground torn away along its line and the sky torn open (sections E and F).
5. PINBALL: the pinball riot with burning balls on the long table (section A).

The locks: the boss is the same machine that came out of the Submit button (approved LOOK 1); a machine only, no creatures, no people, no faces; nothing from any show or game, and none named in a prompt; the arrow is the approved white mouse arrow, with no arms or legs in subjects 1 to 3, with the approved finish pose's arms and legs in subject 4, inside the clear ball in subject 5; in subjects 1 to 3 the health bar is the only thing at the top; no pop-up windows; no words other than the health bar's label, the word Submit on the button and the code. One take per picture, no judging for taste, a retake only for a failed call or broken text.

## The codes, one line each

What each frame shows, and what is off, said plainly. Seen at full size.

- R11 BOSS A: low from the arrow's side, the crawl beat. The approved machine towers over the scorched arrow, one leg driven into the floor, storm sky, bar full. Weak: the cloak strips are two small rags and the ram leg does not read as a ram.
- R11 BOSS B: from above and behind the boss, the hold beat, cannon charging. It came out almost straight above, not over the shoulder; the muzzle does not point at the arrow; the room is lighter than storm dusk. The boss reads large; the menace reads less than in A.
- R11 STAGE2 A: close, the instant of change. Three bores, white core, wings flying off, shield bursting, bar at half. Off: the wings leave with the guns still on them, and the shield is still in place, shattering.
- R11 STAGE2 B: wide and high, just after the change. A ring of fire on the floor, the core white, bar about half. Off: TWO arrows at lower left; more top-down than very wide.
- R11 ARENA A: straight above on the approved layout, late in the fight. Pillars down to stumps, craters, geysers, lava in every seam, bar at a quarter. Off: the boss is still in first-stage form (shield, wings, one cannon); no tilted slabs and no lava lake; it reads less wrecked than section D asks.
- R11 ARENA B: low and wide under the storm sky, tilted slabs, lava falls, four geysers. It reads the most wrecked of the ten and it BREAKS THREE LOCKS: the hero is drawn as a small figure with a head, arms and legs; the boss is a different machine (a round turret body on four legs); the pillars are squat blocks. Void for building until the Builder rules.
- R11 BLAST A: very wide from the side. The arrow with the approved arms and legs fires a white and blue beam; the ground is torn away along the line with lava under it; the sky is torn open in a lane with a burning rim; towers are cut through. Off: the boss stands whole in the beam, not coming apart.
- R11 BLAST B: a high pull-out. A ring hole in the cloud deck, a dome of light on the horizon. Off: the arrow is tiny with its fists raised (the power-up pose, not firing); the beam does not clearly leave its hands; the word Submit is turned on its side; an empty health-bar frame lies on the far floor; the arena is mostly whole. It reads calm and small for the peak of the film.
- R11 PINBALL A: low long view, lamps on, fireworks over the roofs. The hero ball with a white-gold flame and a cyan rim on the right flipper; four burning steel balls clearly seen (five asked; a fifth trail at the top has no clear ball).
- R11 PINBALL B: blackout from high, fire the only light. Five burning steel balls and the burning hero ball. Off: a second, unlit clear ball with an arrow sits at the firehouse, carried over from the input picture; the signs are still readable though the table is meant dark.

How A differs from B, per subject: BOSS, low from the arrow's side with the plan's full dress against high from behind the boss with strict LOOK 1. STAGE2, close at the instant against wide just after. ARENA, straight above on the approved layout against low and wide under the sky. BLAST, wide from the side against a high pull-out. PINBALL, lamps on from low against blackout from high.

## Choices made, each undone by one word

- No health bar in the two BLAST frames: the fight is over there and the approved finish picture has none.
- The pinball machine's own signs ("Mom's Basement", "Unemployment Office" and others) are kept because the machine stays the approved machine. Read strictly, that is against "no words in the picture". Put to the Builder.
- The code is stamped by script in the bottom right corner of each frame, not drawn by the image model, so the top holds only the health bar and the text cannot come out broken.
- File names follow the derby's pattern (project, round and code, size); earlier rounds used short names.

## Inputs, and what each controlled

Every image input is a picture from this repo. No show or game is named in any prompt. The prompts as written are in `inputs/prompts.json`, one entry per code with its image list in order.

- `inputs/boss-side.png`: round 8's `LOOK-1-from-the-side.png` with its band cropped off. A working guide to the machine's side, not an approved picture. It shows six legs; the prompts say four. Used in BOSS A and B, STAGE2 A and B, ARENA B, BLAST A.
- `references/approved-002/boss-turret-out.png`: the machine's identity, the button on its back, the cannon. BOSS A and B, STAGE2 A and B, ARENA A, BLAST B.
- `references/approved-002/boss-arena.png`: the arena's layout, floor, pillars and glass. BOSS A and B, STAGE2 A and B, ARENA A and B.
- `references/approved-002/boss-arena-after-the-cannon.png`: the damage already done, and the place of the finish. BOSS A and B, STAGE2 A and B, ARENA A and B, BLAST A and B.
- `inputs/arrow-scorched.png`: a crop of `references/approved/cursor-damage.png` (x 790 to 1150, y 30 to 745), the hurt arrow. BOSS A and B.
- `references/approved/cursor-damage.png`: the arrow's damage sheet. STAGE2 A and B, ARENA B.
- `references/approved-002/finish-blast.png` and `finish-poses.png`: the beam, and the arrow's arms and legs in the finish pose. BLAST A and B.
- `references/approved/last-save.png`, `clear-ball.png`, `tier-street.png`: the approved pinball machine, the clear ball with the arrow in it, the long table. PINBALL A used all three; PINBALL B used `tier-street.png` and `clear-ball.png`.

## Calls and retakes

Fourteen image calls, all on one model (`nano_banana_pro`) at 16:9, none failed. The model returns 2752 by 1536, which is not exactly 16:9; each frame is the centre 2731 by 1536 scaled to 1920 by 1080.

- Ten first takes, one per code.
- One void take, caused by my own error. My first run read the prompt file through an output that was cut at 40,000 characters. The cut fell inside a string and the file still parsed, so ARENA A was never sent and STAGE2 B was sent with a prompt that was not the one written: its own first 4,566 characters joined to the tail of ARENA A's text (`inputs/sent-STAGE2-B-take0-spliced-prompt.txt`). I set that take aside as void before looking at it and sent STAGE2 B and ARENA A once each with the right prompts. One extra paid call came from this. The other eight prompts were checked identical to the file, text and image lists. The void take is kept in `takes/` under "take 0 VOID wrong prompt"; looked at afterwards for the rules only, it shows one arrow and a lava lake and breaks no lock, but it was not made from the brief's prompt.
- Three retakes for broken text, each a one-change edit of its own first take, checked by zoom and by pixel difference: ARENA A (a stray "25%" printed in the health bar, removed), BOSS A (the word on the button read like "Submin", now "Submit"), BLAST A (the word read "submIt", now "Submit"). The prompts as sent are in `inputs/sent-*-take2-prompt.txt`; the replaced first takes are in `takes/`. The edits redrew small parts of the frames outside the text (under 2.3 per cent of pixels past the threshold in each); by eye the frames are the same.
- Not retaken, because the brief allows a retake only for a failed call or broken text: ARENA B (three locks broken), STAGE2 B (two arrows), BLAST B (the word Submit is spelled right but turned on its side). Put to the Builder.

Checked in all six fight frames: the health bar's label reads SUBMIT and the bar is the only thing at the top; in BOSS A a wisp of cannon smoke drifts over the bar's right end. Nothing of any show or game is in any frame.

## Files

- The ten frames, 1920 by 1080, code in the bottom right corner: `Worst Job Application Ever - R11 <SUBJECT> <A or B> - 1920x1080.png`.
- `Worst Job Application Ever - R11 contact sheet - 822x1332.jpg`: all ten, A left and B right, labelled.
- `takes/`: every frame without its stamp, the three replaced first takes and the void take, as JPEG at 1920 by 1080.
- `inputs/`: the two working crops, the prompts as written, and the four prompts as sent that differ from them.
