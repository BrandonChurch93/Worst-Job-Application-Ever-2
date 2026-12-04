# Finish: the standing arrow, the power-up, the blast and the last moment

Unit "finish", branch `agent/b-finish`. Files: `src/cursor/stand/*`, `src/boss/finish/{acting,fx,index}.ts`, `tests/b-finish.test.ts`, `pipeline/change002/finish-shots.mjs`, this file and `pipeline/change002/proof/finish/`.
Every number below is marked MEASURED (a run or a render of this branch), STATED (read from code or said by someone, not run by me) or UNKNOWN.

## What the fight helper calls

Import from `src/boss/finish/index` (the bare `src/boss/finish` resolves to the fight helper's `finish.ts`).

- `finishPart(inputOf, levelOf)`: a part for one anchor shape; or `makeFinish()` with `pose(input, light)`, which returns the `FinishState` it drew.
- `finishState(input)`: the pure acting. `state.up` true while the figure is drawn (hide the ordinary arrow for as long). `state.feet` the middle of the feet (a walk starts there). `state.press` 0 to 1: how far the fist has the button down; it goes to 1 in 0.05 s at the press mark and stays 1 (the fist never lifts), so the look helper can hold the button down from it.
- `finishEvents(before, now)`: the moments a sound belongs to between two steps.
- `kneelSpot(button)`: where the feet's middle must be for the fist to land on the button.
- `beamLight(state)`: the beam as the arena's `BeamLight` (line and strength), or null.
- `FinishInput`: `time` (view time), `arrow` (tip of the lying arrow), `power: { at, end? }`, `marks: { arms, stand?, charge, fire, end, walk, kneel, fist, press }`, `charge` and `shot` (0 to 1), `walk: { x, y, walked, pace? }` (feet's middle, px walked), `button` (`buttonAt(view)` of the look), `target` (the fallen boss).

All of it is a function of the marks and the view time. No clock, no random number.

## Decisions

1. The figure is the approved arrow (same body mesh and material, same arms), tip up, standing on its tail, with two legs of the arms' own hose and thickness and two shoes. Lying, it coincides with the pointer, so getting up and lying down start and end on the ordinary arrow.
2. "Upright" for a camera that looks straight down is a rise of the figure's plane about the line of its feet (`STAND.rise`, 0.698 rad, 40 degrees, by the Builder's ruling of about 01:31Z; it was 0.62 rad in the first pass; see `proof/finish/rise-40-60.png`). Height is sold by a long drawn shadow that starts at the shoes, by the head nearer the lens, and by a small light on the face.
3. The long shadow is my own mesh (the engine squashes tall shadows): every shadow-casting piece is drawn a second time, projected onto the ground along the key's direction. While the beam stands it swings to fall away from the hands.
4. The beam is FINISH A (white core, blue edge, thin streaks), not gold; the power-up is the pose sheet's first figure with a gold flame. The hands go back to the hip first (the pose sheet's second figure).
5. Legs exist from standing up to the page turn after the blow and nowhere else (Builder's ruling). After the blow the figure stays, fist on the button; there is no lying down after it. `finish-liedown` is only after the power-up's burst (0.5 s after the power's end).
6. Lengths (Builder, 00:36Z): the moves have their own lengths, the holds take whatever is left between two marks. The rise (0.95 s) starts at `arms` and plays under the charge; a fire mark before it is over quickens what is left to end as the beam leaves. The beam leaves the hands 0.2 s after `fire`. The arms go on dropping through the first step. Knees land 0.4 s after `kneel`, settled at 0.68 s, one breath of 0.6 s, then a hold. Fist: dip 0.1 s, high at 0.42 s, held, drawn back 0.3 s before `press`, lands on `press`. `press` must be in the marks 0.3 s before it happens.
7a. The figure kneels before the button, never on it: `kneelSpot(button)` puts the feet's middle 31 px before the button's near end and 6 px below its middle line (for the look's 226 px button at (960, 650): (816, 656)); the fist lands 27 px in from that end, on the middle line.
7. The walk is counted in px walked, one step per 54 px (six steps on 320 px): long dragging steps, a foot always on the ground, the body dropping onto each foot.
8. The cold beam lights ask for no shadow: the arena draws the pillars' long shadows from `beamLight`, the figure draws its own.
9. What burns is laid over the picture, not added to it (the page is nearly white), with colours above 1 so the finishing pass makes them glow.
10. Second pass (01:14Z to 01:20Z): the ball's light and the three beam lights were about halved (ball 0.12 to 0.62, beam 1.0, 1.1, 0.9 times its opening) so the page does not go white and the arrow's white face holds; the gold round the figure during the charge and the blast is now a crackle of thin gold arcs on the ground that jump 15 times a second (`fx.crackle`, a function of view time), not a smear; the flame is five broad tongues behind eleven to sixteen narrow ones, orange at the edge, yellow white in the middle.
11. The dark puff about 50 px ahead of the hands in the first third of a second of the beam is the look's own smoke on the boss's near corner (it stands in the charge picture too, before any beam); nothing of mine is drawn there (STATED from reading `acting.ts`: my smoke starts at the beam's end, my dust only at the knees and the blow).
12. Third pass (01:33Z to 01:39Z, after the Builder's six faults): the limbs are thick black hose (legs 6.2 px across times the arms' own taper, arms 1.3 times the approved hose), the gloves 1.5 times the approved hand, the shoes 23 by 10 by 16 px. They grow to that with the legs, so the lying figure still coincides with the pointer. The arms' part of this is the NEEDS commit below.
13. One number for the figure's size: `FinishInput.scale` (1 when left out). It grows in about the feet as the legs come out (the lying arrow is always the cursor's own size) and carries the hands, the ball, the flame, the skid, the stride of the walk (54 px times the scale per step), the fist's reach and `kneelSpot(button, scale)`. Not scaled: the beam's width and the smoke puffs' size. Rendered at 1 and, for four pictures, at 1.5 (`report-scale15`).
14. The beam: a narrower white core, a bluer body with a rough edge, and two thin lightning lines along it that jump 18 times a second and show in patches.
15. The button's one point after the blast is (960, 650) (fight helper, 01:39Z); the kneel spot stays (816, 656) for the look's 226 px button.
16. A gripping hand of the standing figure closes to a real fist (02:06Z): the approved grip only curls the fingers a little, which from above read as an open glove. `Arms.clench` (second NEEDS commit) folds them under; the figure sets it as the legs come out. The power-up's two hands and the raised hand before the blow are fists now; the open palms of the fire pose are unchanged (their grip is 0).

## Events (for sounds; this unit makes no sound and spends nothing)

Seconds are counted from the `arms` mark with the Builder's set (charge 0.10, fire 4.12, end 6.25, walk 6.65 for 2.8 s over 320 px, kneel 9.45, fist 10.75, press 11.65). STATED from the marks, not measured in the film.

| event | second | length the sound wants |
| --- | --- | --- |
| `finish-standup` | 0.00 | 0.9 s |
| `finish-charge` | 0.10 | to the fire: 4.2 s in the film, a loop while held on the live site |
| `finish-fire` | 4.32 (fire + 0.2) | 0.4 s crack, then the beam's body to 6.25 (1.93 s) |
| `finish-beam-end` | 6.25 | 0.5 s |
| `finish-step` 1 to 6 | 6.89, 7.36, 7.83, 8.30, 8.78, 9.25 | 0.25 s each |
| `finish-knees` | 9.85 (kneel + 0.4) | 0.35 s |
| `finish-fist` | 10.75 | 0.45 s |
| `finish-press` | 11.65 | 0.6 s |

Power-up, seconds from `power.at`, with `end` = E (3.4 when left out):

| event | second | length |
| --- | --- | --- |
| `finish-standup` | 0.00 | 0.9 s |
| `power-up-rise` | 0.75 | E - 0.75 (2.65 s) |
| `power-up-burst` | E | 0.6 s |
| `finish-liedown` | E + 0.5 | 0.8 s |

`finish-charge`, `finish-fist` and `finish-press` fall on the fight helper's marks of the same names: emit each once.

## NEEDS

Two, both in `src/cursor/act/arms.ts`. The first: `5a618eab` "NEEDS: the arms take a bulk and a glove size" in `src/cursor/act/arms.ts` (the arms' owner): two numbers on `Arms`, `bulk` and `glove`, both 1 by default, so nothing changes anywhere else; the standing figure sets 1.3 and 1.5. No other file outside my own was edited.
A second: `c6bc4a76` "NEEDS: the arms take a clench" in the same file: one number on `Arms`, `clench`, 0 by default, so nothing changes anywhere else.
- Look helper: `buttonAt(view)` gives the button's place; the button is held down from `state.press` (Builder, 00:41Z). Nothing of mine to change.
- Fight helper: wires `finishPart`, hides the ordinary arrow while `state.up`, passes `beam: () => beamLight(state)` to the arena.
- The no-legs rule: `AGENTS.md` line 228 ("The cursor never has ... legs, feet ... Check G12 tests it"). I found no line in `tools/` or `tests/` that reads legs or feet (STATED, by search), so no check should go red; the sentence itself wants re-pinning at the merge.

## Counts (MEASURED in my harness, software GL, `out/work/finish-shots/counts*.json`)

Draw calls of the finish alone (figure, its drawn shadow, what burns):

| moment | film tier | low |
| --- | --- | --- |
| power-up (flame, ring, glow) | 14 | 13 |
| charge (ball, aura) | 15 | 14 |
| blast (beam, flare, aura, skid) | 17 | 16 |
| after (smoke, skid, scuffs) | 14 | 13 |

Triangles of the finish: 31,088 at the film tier (the figure 15,544, drawn twice: once for its shadow), 28,208 at low. Lights asked of the pool: 1 for the face, 1 gold, 1 for the ball, 3 for the beam (none with a shadow), at most 5 at once; the ball's asks for a shadow.
Whole-frame draw calls in the harness (the arena and the look of this branch, not the page): charge 496, blast 334 to 602 by the moment, after 119 at the film tier; charge 285, blast 242, after 94 at low.

## Proof

`pipeline/change002/proof/finish/report-*.png` (each at most 1200 px). Made by `node pipeline/change002/finish-shots.mjs` then `node pipeline/change002/finish-sheets.mjs`, all in my harness (`src/cursor/stand/harness`), not on the real page: the fight helper has not wired `finishPart`.

Third pass (rise 40 degrees, thick limbs, big gloves and shoes, softer lights, crackle, bluer beam), rendered 01:38Z to 01:47Z at 1 sample:
- `report-poses`: the three poses from the side beside `finish-poses.png`, and from straight above.
- `report-rise`: the pose at 40 and at 60 degrees with its shadow, film size and three times.
- `report-stills`: charge, blast and after at 1920 by 1080 beside the three approved pictures.
- `report-strips`: the fire, the fall to the knees and the blow, every frame for twelve, then every second.
- `report-four`: power-up, charge, blast, the fist on Submit.
- `report-fist`: the fist and the blow, larger (tiles twice the width of `report-strips`), rendered 02:06Z to 02:11Z with the fist.
- `report-scale15`: charge, blast, after and the fist on Submit with `scale` 1.5 (`--scale 1.5` on the shots tool), rendered 02:00Z before the fist change.

First pass only, NOT rendered again (thin limbs, rise 35.5 degrees, old flame): `report-getup` (getting up, the power-up's burst, lying down), `report-walk` (the walk), and the fist rows of `report-blow`. The moves in them are the same code as now; the look of the figure in them is out of date.

The harness draws no ordinary arrow in the finish script, so the frame before the `arms` mark in the getting-up strip is empty ground: the page draws the pointer there.

## Size (Builder's fault 6)

- The standing figure is 91.8 px from the soles to the tip in its own plane (STATED: `STAND.tip`, hip 31 px plus 16.5 outline units of 70 / 19 px), about 82 px in the charge's crouch. Seen straight down at a rise of 40 degrees that is 70 px of page (63 px crouched), so 70 film px at 1920 by 1080 with no close view and about 141 film px in the fight helper's 2x close view (STATED, computed; not measured on the real page, which does not draw it yet).
- In `finish-charge.png` and `finish-blast.png` scaled to 1920 wide the figure is about 210 px tall and 300 to 385 px wide (MEASURED by eye on a 600 px copy, give or take 15 percent).
- So with the 2x close view a `scale` of about 1.5 brings the figure to the pictures' size; without the close view about 3. `FinishInput.scale` is the one number; 1 by default. One set of four pictures was made at 1.5 (`report-scale15`): the figure kneels clear of the button and the fist lands on its near end; the walk at 1.5 was not rendered (UNKNOWN).

## Known weak points at the last push

- The fist is new at 02:06Z: seen in `report-fist` and the power-up tile of `report-four` and `report-poses`; the charge, blast, fire and knees pictures were rendered just before it (their hands are open or nearly so, so little changes).
- In the charge the arrow leans so far forward that from straight above its face is narrow.
- The figure is about half the pictures' size until `scale` is set.
- The look's white and orange burst covers Submit during the blast in my harness (the look helper's).
- The beam's lightning is thin and shows in patches; the picture's is heavier.
- `report-getup`, `report-walk` and the fist rows are first pass pictures.

## The shout (Builder, 02:01Z)

- My unit draws no words and makes no sound. No word of the shout is in `src/cursor/stand`, `src/boss/finish` or my pictures, so there is nothing of mine to drop. I did not write to `content/copy-drafts.json`: the line is drawn by the fight helper, and two helpers writing the same draft would collide at the merge (decision of mine; say so if you want it from me).
- From `finish-arms` to `finish-fire`, film: 4.13 s (STATED: `SHOUT.fire` minus `SHOUT.arms` in `src/boss/tune.ts` on `origin/agent/merge55`; the fight helper's 01:30Z film times 48.80 and 52.92 give 4.12). What my figure does inside it (MEASURED at 60 steps a second from `finishState` with those marks): standing at 0.57 s, the ball first seen at 0.45 s, the ball full at 3.78 s, the coil from 4.03 s (STATED: `FIRE.coil`), the beam leaves the hands at 4.33 s, the beam gone at 6.58 s.
- Live: the fire mark is the visitor's. Earliest by your ruling of 00:36Z, 0.2 s after the arms (MEASURED: standing at 0.30 s, no ball at all, the beam leaves at 0.42 s); latest 6 s (STATED: `FINISH.alone` on merge55; MEASURED with that mark: the ball full at 5.62 s, the beam leaves at 6.22 s).
- The span the shout is shown in: the fight helper's, 0.10 s (`SHOUT.beats[0]`) to the fire mark at 4.13 s, about 4.0 s (STATED from his table; I cannot measure his drawing).
- Do six words in one roar sit in it: yes in the film, as I judge it (not measured against a recording). "I have five years of experience" is nine syllables; 4.0 s is 0.45 s a syllable, a slow build. The ball grows through the whole span and is full 0.35 s before the fire mark, so the last word wants to land on the coil and be held through the beam leaving the hands: the roar's end belongs at 4.33 s, 0.2 s after the fire mark, not at it. Nothing needs to move and the unit need not be longer. On the live site an early click cuts the line short: either the words run on over the beam, or the click is held until they are out. That is the fight helper's and yours to choose.
- The flat bar of three bands on the real page: `src/boss/finish.ts` lines 51 to 54 on `origin/agent/merge55` (the fight helper's stand-in: the boxes `finish-blast` and `finish-blast-core`). Nothing outside my own folders calls `finishPart` or `makeFinish` of `src/boss/finish/index` on that branch (MEASURED by `git grep`), so my beam, figure and flame are not on the real page yet.

## The power-up against the pose sheet's "Powering up" figure (decided 7:12 PM MT, change note 004)

- There: fists raised (two fists since 02:06Z), legs apart with bent knees, thick hose, round shoes, a ring of flames on the ground, a gold glow under the feet. Seen in the power-up tiles of `report-poses` and `report-four`.
- Not there: the flame. The sheet's is low, lapping at the feet and the ring with a few thin licks up the sides; mine is a tall fan of tongues behind the whole figure, head high. Still to do: bring the tongues down to knee height, make the ring's flames the main fire, keep two or three thin licks rising past the arms. The fists stand a little wider and lower than the sheet's, level with the head rather than at the shoulders.
- Legs in the power-up and the finish only: that is what the module does (legs exist while `state.up`).

## Runs (MEASURED, with exit codes)

All on this branch after the merge of `origin/main` (b66ff094) at 01:39Z, head `0f7d5f56` (only notes, the shots tool and proof pictures were committed after it):
- `npm run determinism`: EXIT 0 at 01:51Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 01:52Z ("bots: all clear").
- `npm test`, whole, alone, detached, 01:52Z to 01:58Z (342.7 s): EXIT 1. 43 failed, 2205 passed, 17 skipped of 2265; 12 files failed, 172 passed, 13 skipped of 197. None of the red ones is mine: `tests/b-finish.test.ts` passed 13 of 13 in that run. The red files: `config.test.ts` 26, `boss-closer-acting.test.ts` 3, `boss-fight.test.ts` 3, `cut-of-build.test.ts` 2, `harness-plan.test.ts` 2, `polish-turn2.test.ts` 2, `audio-cues.test.ts` 1, `film-cut.test.ts` 1, `harness-keep.test.ts` 1, `site-finish-film.test.ts` 1, `site-finish.test.ts` 1, `roughcut.test.ts` (the file fails to load). I did not run the whole set on the branch before my work, so "not mine" rests on what they test (the config, the fight's film, the cut list, the page turns' times), not on a before and after (STATED).
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 13 of 13, at 01:59Z.
- `npx tsc --noEmit -p .`: EXIT 0 at 01:59Z.

Again after the fist change (head `db0b0929`, the last change to any source file):
- `npm test`, whole, alone, detached, 02:11Z to 02:17Z (345.8 s): EXIT 1. 43 failed, 2205 passed, 17 skipped of 2265; the same 43 as the first run (the two lists compared, no difference); `tests/b-finish.test.ts` 13 of 13 in that run.

- `npm run determinism`: EXIT 0 at 02:22Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 02:22Z ("bots: all clear").
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 13 of 13, at 02:23Z.
- `npx tsc --noEmit -p .`: EXIT 0 at 02:23Z.

## Second task (the Builder's mail after the 02:30Z report), five items, each its own commit

Decisions:
17. Size. `SCALE = 1.5` in `src/boss/finish/acting.ts` is the default of `FinishInput.scale` and of `kneelSpot(button, scale)`. With it grow: the figure about its feet (as the legs come out), the hands and the ball's place and size, the beam's width (the beam's shader measures across itself in the figure's own px), the flare at the hands, the smoke, the skid marks and how far the blast shoves the feet (38 px times the scale), the stride (54 px times the scale), the scuffs, the dust, the gold glow on the ground and the two small lights that belong to the figure. Not scaled: the beam's length and its three lights.
18. Kneel spot at 1.5 for the 226 px button at (960, 650): (793, 659). That is `kneelSpot({ x: 960, y: 650, w: 226 })`. The fist lands at x 874, 27 px in from the button's near end, 81 px ahead of the feet. (First it was (800.5, 659), with `KNEEL.clear` 31: see 23.)
19. The blow was a snap in the figure, not the strip's step: the body went down on the fist's own curve (`inCubic` over 0.14 s), which does 32 percent of the whole move in the last frame before the press (STATED, from the curve). Now the fist keeps that curve and lands on the frame of the press; the body is thrown after it from 1 frame before the press to 6 frames after (`LAST.follow` 0.1 s), eased at both ends, at most 21 percent of the move in one frame (STATED, from the curve). The sag over the fist starts when the body is down.
20. Power-up against the pose sheet's "Powering up" figure. While the ring burns (`fx.ring` 1, the power-up only) the fire is low: five broad low flames behind the legs, low tongues along the ground between the shoes, the ring's flames twice as tall as before and wider (the main fire), and three thin licks that rise past the arms (two on the left, one on the right). Without the ring (the charge and the blast) the gold stands round the whole figure as before. The fists are in and up: `POSES.power` hands at (-27, 67) and (29, 70), from (-33, 61) and (36, 63).
21. Fault 2, the fire pose. Seen from straight above only the tilt of the figure's plane changes how much of the white face shows. In `POSES.fire` and `POSES.fireOver` the figure now leans back from the blast (`rise` 0.6: 24 degrees off the ground instead of 40), which shows 91 percent of the face's height instead of 77 (STATED, cosines), the chest is puffed (0.3), and the hands are 14 px lower so the arm that crosses the body crosses the tail, not the middle of the face.
22. The legs rule is pinned in `tests/b-finish.test.ts` ("the legs rule"): at every frame of a 32 s script the figure has no legs, does not stand and is not drawn outside the power-up and the finish; it never stands when the fight gives neither a power-up nor the arms mark; the legs are back in before the power-up hands the arrow back; and no file of `src` outside `src/cursor/stand` and `src/boss/finish` takes the standing figure in. Not pinned: what three.js draws (the figure hides its hose and shoes when `legs` is at most 0.02; that line has no test, STATED).
23. What broke at 1.5 and was mended. Looking at every frame of the knees strip, the figure stood at the end of its walk with its hanging right hand and its front toe on the button's rim. Two changes: `KNEEL.clear` is 36 (was 31), so the kneel spot is 5 px times the size further from the near end (at size 1 it moves from (816, 656) to (811, 656)); and on the walk a hand that hangs ahead of the body is held back to stay `KNEEL.hand` (10 px of the figure) short of the button's near end. Nothing else was seen to break in the walk, the knees, the fist and the blow at 1.5.

### Size (MEASURED)
The figure standing at ease (`out/work/finish-shots/size.png`: the close view x 300 to 1260, y 270 to 810, straight down, alone on the page, 1920 by 1080): its dark pixels (brightness under 70 of 255) span 231 px in height, shoes included, and 284 px in width, hands included. The approved pictures show about 210 px (MEASURED by eye, give or take 15 percent, as before).

### Proof of the second task (all from my harness, size 1.5, the fight's close view where a whole frame is shown)
- `proof/finish/report-t2-walk.png`: the walk (every fourth frame, 44 frames) and the knees. Rendered before the mend of 23: the last walk tiles show the hand on the button's rim. The walk here is short (151 px, two steps), because my script's arrow starts nearer the button than the film's.
- `proof/finish/report-t2-knees.png`: the knees, 34 frames, after the mend of 23: the figure stops clear of the button, then falls.
- `proof/finish/report-t2-fist.png`: the fist, 26 frames. Rendered before the mend of 23 (the figure stands 7.5 px nearer the button than it does now).
- `proof/finish/report-t2-blow.png`: the blow as the first strip showed it (every frame for twelve, then every second). Before the mend of 23.
- `proof/finish/report-t2-blow-near.png`: every frame from 6 before the press to 14 after, after the mend of 23. The fist lands on the 7th tile; the body turns down over tiles 8 to 12.
- `proof/finish/report-t2-power.png`: the pose sheet's "Powering up" figure, the build at a right angle to the figure, the build from straight above.
- `proof/finish/report-t2-fire.png`: the fire pose before and after, both at size 1 so the two can be compared.
- `proof/finish/report-t2-stills.png`: charge, blast and after beside the approved pictures. Rendered before the mend of 23 and before the hands of the "arms stay out" moment were lowered; the charge and the blast are not touched by either.
One sample a frame in the strips (they were three before): edges are rougher than the film's.

### What the pictures of the second task show, as I see them
- Size: 231 film px tall in the close view (MEASURED, see above). The figure reads at the size of the approved pictures.
- Walk, knees, fist, blow at 1.5: every frame of the strips looked at. One fault found and mended (23). The shin and the shoe behind the kneeling figure read as a dark heap rather than as a leg; that was so at size 1 too.
- The blow: the fist lands on the frame of the press; the body turns down over the next five frames. No frame now carries the whole turn.
- Power-up: the fire is low and the ring is the main fire. Against the sheet: my fists are now above the head, the sheet's are at the height of the shoulders with the elbows bent close to the body; my flames are broader and more even than the sheet's thin wisps; the sheet has licks as high as the fists on both sides, mine are short and mostly on the left.
- Fire pose: the face shows more of its height than before, but the gain is small to the eye. The arrow's own outline is narrow, and the arm still crosses it. Fault 2 is eased, not closed.
- Stills at 1.5 in the close view: in the charge the figure is hard to read under the ball and the gold crackle. In the blast the look's white and orange burst over the button hides most of my beam; what shows of the beam is thinner than the approved picture's.

### Draw calls at 1.5 (MEASURED, harness, film tier)
The finish alone: power-up 14, charge 15, blast 17, after 14, knees and blow 14 (13 before the dust). Triangles 31,088. The same as at size 1.

### Runs of the second task (MEASURED, with exit codes)
On head `ca874b5f`, the last change to any source file:
- `npm run determinism`: EXIT 0 at 03:00Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 03:00Z ("bots: all clear").
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 17 of 17, at 03:01Z.
- `npx tsc --noEmit -p .`: EXIT 0 at 03:01Z.
- The whole `npm test` was not run again in this task (it takes 6 minutes; the last whole run was on `db0b0929`, EXIT 1, 43 red, none mine by what they test).
Commits of the second task: `8ab57b5d` (size 1.5), `d45017e8` (the blow), then the power-up, the fire pose, the legs test, the tools and notes, and `ca874b5f` (the mend of the kneel spot).

Report of the second task sent to the Builder at 03:02Z with four pictures (report-t2-walk, report-t2-power, report-t2-blow-near, report-t2-fire). The fight helper was told the new default size, the kneel spot (793, 659) and the step count.
Open after it: the power-up's fists stand above the head, the sheet's at the shoulders (suggested hands (-36, 54) and (38, 56), not done); the walk and the fist strips are not re-rendered after the mend of 23; the whole `npm test` was not run on this head.


## Third task (Builder's mail of 03:03Z)

### Decisions
24. The power-up pose to the sheet (item 1). `POSES.power` hands are now `[-30, 50, 7]` and `[32, 52, 7]`: at the height of the shoulders, beside the body. The Builder's suggested hands (-36, 54) and (38, 56) were tried first: with the arms' roots where they were, the hoses arched out over the fists and the arms read as held out to the sides. So the pose has a new field `tuck` (0 to 1; `STAND.tuck` 3.8 outline units): the arms leave the body that much lower, for this pose only, and rise to the fists as on the sheet. Every other pose has `tuck` 0 and is drawn as before. Against the sheet, as I see it: the fists are at the shoulders and close to the body; the sheet's elbows stand further out than mine (my hoses rise in a shallow bow, the sheet's arms have a sharp elbow); my right fist touches the edge of the arrow.
25. The flames to the sheet (item 1). In the power-up the fire is five tall thin wisps (two at each side, 80 to 106 px tall before the size, one low behind the legs), thin short tongues along the ground that are taller toward the sides, and the ring (flames 8 to 13 wide, 10 to 28 tall). No broad fan. Against the sheet: the wisps are thin and reach the fists and over on both sides; the sheet's wisps curl, mine are straight spikes.
26. The power-up fitted to its window (item 2). Cause, MEASURED by reading the fight helper's `src/pages/step4/index.ts` line 192: it gave `power.end` 1.85 s after `at`, my moves up took 1.6 s, so the fists were held 0.25 s. New input `power: { at, until }`: `until` is the view time by which the figure must lie on the page again. The moves (getting up, the dip, the fists up, the burst, lying down) are then played in a share `quick` of their own time so that the fists are held `POWER.held` 1.1 s; never quicker than `POWER.quickest` 0.55 unless the window is shorter than the moves. `powerPlan(pw)` returns `{ quick, end, over }` in seconds after `at`. `power.end` and no end at all work as before; no name the fight calls is changed. For the fight's 3.15 s: quick 0.707, fists in the pose at 1.13 s, held 1.10 s, burst at 2.23 s, lying at 3.15 s (STATED from the formula; that both fists are within half a px of the pose for at least 1.0 s and that the figure lies at `until` is MEASURED by the test "the power-up fitted to a window").
27. The charge and the blast (item 4). Behind the figure the ground is darkened to amber while it charges and fires (`uDark` in the glow), the crackle is thinner and kept off the figure, the ball throws fewer rays. The beam at the hands is core 13 px and glow 30 px half-width before the size (they were 4 and 15).
28. What of the look hides the beam on the real page (STATED from reading `src/boss/look1/fx.ts` on merge55, block "The finishing blast", lines 546 to 566; not tested by switching it off): the stream of `sparks` at the body's middle (8 ticks, HOT at 2.2) and each part's `pop` (a `flash` of colour [0.85, 0.92, 1] at 1.6, HOT `sparks` at 2.4, a SOOT `burst`). Mailed to the fight helper; that file is not touched.
29. The fire pose (item 5): left as it is. No further try was made.

### Proof (all from my harness, not the real page; the strips one sample a frame)
- `proof/finish/report-t3-power.png`: the sheet's "Powering up" figure, the build at a right angle, the build straight down.
- `proof/finish/report-t3-stills.png`: the charge and the blast at 1.5 in the close view beside the approved pictures.
- `proof/finish/report-t3-walk-a.png`, `report-t3-walk-b.png`: the walk after the mend of 23, all 44 frames. The harness's arrow now lies at (520, 500), so the walk is about four steps and the framing is not that of the earlier strips.
- `proof/finish/report-t3-fist.png`: the fist, 26 frames, after the mend.
What they show, as I see them: every frame of the walk and of the fist strip looked at. The hand nearer the button is held back and stays off the button and its rim in every frame, also at the standstill; the fist rises and stays on the screen. In the charge the arrow and its hands read against the amber ground. In the blast the beam is as thick as the approved picture's from the hands on; over the button the look's white and orange burst still covers it.

### Open
- The real page was not rendered by me: whether the fight holds the pose there depends on the fight helper taking `until`.
- The fire pose: fault 2 eased, not closed.
- The whole `npm test` was not run in this task.

### Draw calls (third task)
The finish alone in the power-up at 1.5: 14 draw calls, 31,088 triangles (MEASURED, harness, film tier, on the last pose render). Charge and blast: no mesh was added (the dark ground is a uniform of the glow that was there), so 15 and 17 as before (STATED; the log of that render was not kept).

### Runs of the third task (MEASURED, with exit codes)
On head `5853431c`, the last change to any source file:
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 20 of 20, at 03:20Z.
- `npx tsc --noEmit -p .`: EXIT 0 at 03:20Z.
- `npm run determinism`: EXIT 0 at 03:25Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 03:25Z ("bots: all clear").
- The whole `npm test`: not run.
Commits of the third task: `0f4d1075` (the input `until`), `8f7bc9e6` (the pose), `5853431c` (wisps, charge, beam), then the tools, the proofs and these notes.
The fight helper was told at 03:11Z: the input `power: { at, until }`, `powerPlan`, and the part of the look that hides the beam.


## Fourth task (Builder's mail of about 03:38Z, with the Builder's note of 03:28Z and the fight helper's mail of 03:29Z)

### Decisions
30. The grey body (item 1). Cause, found by measuring and by moving the light: when the figure stands, the white face is tipped 40 degrees away from the key, and my own fill light (`FACE` in `src/boss/finish/index.ts`) was weak (0.3) and stood below and beside the face, nearer the ground than the face. The body was white in the power-up and the charge only because the gold light and the ball's light were on. It is not the material, not the long shadow, and in my harness not smoke. Mend: the light stands on the face's own normal, 45 px from it, power 0.8, reach 160; it is turned down while the gold aura is on. My own hand smoke is kept low under the figure.
31. Brightness of the body (MEASURED in my harness; mean of the pixels of the white face, of 255, found by flood fill from a seed on the face). Before, on `4dde340f`: walk 170.3 and 168.9, fist 164.9; eight frames of the fist strip 162.6 to 169.0. After: walk 251.3, knees 250.6, fist 250.9; the same eight frames of the fist strip 248.1 to 250.9. The standing figure of the power-up: 227.8 before, 242.2 after. So the walk, the knees and the fist are 3.5 to 3.8 percent above the standing figure. NOT measured on the real page.
32. The ember rim (the fight helper's mail, the Builder's ruling). A thin orange rim on the legs, the arms and the gloves: each rubber piece once more as an inverted hull (`rimStuff` in `src/cursor/stand/figure.ts`), five more draw calls while it shows. The module shows it by itself from `marks.end` on, eased in over 0.5 s; the optional input `ember` (0 to 1) overrides. The white body has none.
33. The figure above the smoke: NOT done. The figure is solid and is drawn before every see-through thing, so no draw order number lifts it over smoke that lies higher than it. The arena's wisps (read on `origin/agent/b-boss`, `src/arena/finish.ts`) rise to z = 8 + 230 g, 300 for the two over the burn; the figure's top is about 100 px above the ground. Either the arena keeps its wisps low near the figure or the figure moves to the late pass; the second touches the cursor's shared materials and was not tried. The fight helper was told.
34. The flames (item 2). In the power-up: nine full flames behind the figure (three at each side, 62 to 116 px tall before the size, three low ones behind the legs), each with a curl of its own (`aFlame.z`), a livelier sway, a paler core; the ground tongues are wider; the ring is kept. As I see the picture: fuller and leaning, gold with a pale core, fists and arrow clear; still more blade than curl against the sheet, and one low tongue stands in front of the right shoe.
35. The charge (item 3). New optional mark `marks.thrust`: from it the figure coils 0.1 s, thrusts the ball forward with both hands in 0.2 s (`POSES.aim`) and holds it until the beam leaves at `fire + FIRE.lead`. The film passes `fire - FIRE.ahead` (0.45), which holds the ball in front for 0.35 s (STATED from the timeline; a test holds 0.25 s at least; seen in all 43 frames). The marks' times do not move. The ball stays and is spent into the beam while it opens (it used to go out two frames before the beam showed). Without the mark (the live visitor, where nobody knows ahead when he lets go) the shot plays as before: no hold.
36. The small shot (item 4, the Builder's note). Rendered in my harness with the fight's numbers (a plain click 0.32 s after the arms, shot 0.25): blue-white in every frame; my beam shader has no orange in it. The fight helper's 54.75 s frame was taken on the old thin beam (core about 2 px at shot 0.25), so the orange is most likely the arena's ember trench under it (STATED, not verified on the real page). Nothing was changed for this item.

### Proof (all from my harness, not the real page; strips one sample a frame)
- `proof/finish/report-t4-white.png`: eight frames of the fist strip before and after, each with its measured brightness.
- `proof/finish/report-t4-power.png`: the sheet's figure, the build at a right angle, the build straight down.
- `proof/finish/report-t4-thrust.png`: every frame from 0.50 s before the beam leaves to 0.20 s after.
- `proof/finish/report-t4-small.png`: eight frames in a row of the small shot, from the frame before the beam leaves.

### Draw calls (fourth task, MEASURED, harness, film tier, finish alone at 1.5)
Power-up 14 (31,088 triangles); charge and thrust 15; blast 17 to 18; walk and knees 19, fist 18 (38,560 triangles with the five rim pieces); small shot 12 to 18.

### Open
- The real page was not rendered by me in this task: the white body, the rim and the small shot are shown in my harness only.
- The figure above the smoke (33).
- The live visitor's shot has no hold of the ball in front (35).
- The flames are not yet the sheet's curling flames (34). The fire pose is unchanged.
- The whole `npm test` was not run in this task.

### Runs of the fourth task (MEASURED, with exit codes)
On head `356fbeaf`, the last change to any source file:
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 22 of 22, at 03:59Z (two new tests: the held thrust, the ember rim).
- `npx tsc --noEmit -p .`: EXIT 0 at 03:59Z.
- `npm run determinism`: EXIT 0 at 04:04Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 04:04Z ("bots: all clear").
- The whole `npm test`: not run.
Commits of the fourth task: `ae5d4269` (white body, ember rim, thrust held), `9a966641` (flames, low smoke), `356fbeaf` (flames curl more, tools, proofs), then these notes.
The fight helper was told at 03:55Z and 04:00Z: the rim by itself from `marks.end`, the optional `ember` and `marks.thrust`, the cause of the grey, the draw order answer, the small shot.


## Fifth task (Builder's mail of 04:14Z)

### Decisions
37. The live thrust (item 2). No new name: on the live site, when the visitor lets go of a charged shot, the fight gives `marks.thrust` the fire mark's own time. With less room before the beam than the coil and the thrust take, there is no coil: the hands go forward with the ball in the first frame after the release (`FIRE.swift` 0.65 of the 0.2 s, so 0.13 s) and the beam leaves `FIRE.lead` 0.2 s after the release. A plain click leaves the mark out and plays the small shot as before. The film's value (fire minus 0.45) plays as in decision 35, whether or not `fire` is known when the thrust begins. The fight helper was told at 04:17Z.
38. The flames of the power-up (item 1). They are now licks (`LICK` in `src/boss/finish/fx.ts`, style 2 of the flame shader): narrow at the foot, widest at a third of the height, drawn out into a tip that curls to its own side; the body see-through (0.4 of full, edge and core stronger), orange gold at the edge with a pale core; nine tall ones with gaps (three at each side, three behind the figure whose tips show over it), short ones on the ground behind the feet at every second place, the low ring kept. No lick and no flame of the ring stands within 15 px (before the size) of a shoe on its front side.
39. The film's view. The licks stand in a plane of their own that has half the figure's rise (20 degrees from the ground instead of 40), feet on the ground, so the film, which looks straight down, sees 0.94 of their length (STATED, the cosine). Tallest flame in the film's view, from the feet line to the highest flame pixel, MEASURED in my harness's film view (a 480 px wide part of the page drawn at 1920 by 1080, so 4 px a page px): before 344 px (86 page px), after 635 px (159 page px). For scale: the figure's top stands 366 px over the feet line in the same view (MEASURED on an earlier render of the same pose, not on the last).
40. The stance (item 1). `POSES.power`: hip (0, 25), hands (-35, 51) and (35, 51), feet (-30, 0) and (30, 0): an even wide squat, both fists at the same height. As I see the picture: fists level, both knees out; the two legs still differ a little because they leave the arrow's body at different places.
41. The figure above the smoke (item 3): nothing done, by the Builder's ruling. The arena keeps its wisps away.

### Proof (my harness, not the real page)
- `proof/finish/report-t5-power.png`: the sheet, the film view before and after, and below them the side view before and after.

### Open
- Nothing of this task was rendered on the real page by me.
- The flames are paler than the sheet's and have no white-hot glow round them; the legs are not yet as even as the sheet's.
- The whole `npm test` was not run in this task.
- `proof/finish/report-t5-live.png` (proof of 37): the live thrust, every frame from 2 before the release to 15 after. As I see it: at the hip up to the release, the ball at the body's middle one frame after, in front at both hands from 0.05 s, the beam from 0.2 s.

### Draw calls (fifth task, MEASURED, harness, film tier)
The finish alone in the power-up at 1.5: 14 draw calls, 31,088 triangles, as before: the licks are instances of the flame mesh that was there.

### Runs of the fifth task (MEASURED, with exit codes)
On head `739a4e33`, the last change to any source file:
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 23 of 23, at 04:28Z (one new test: the live thrust).
- `npx tsc --noEmit -p .`: EXIT 0 at 04:28Z.
- `npm run determinism`: EXIT 0 at 04:33Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 04:33Z ("bots: all clear").
- The whole `npm test`: not run.
Commits of the fifth task: `ca844027` (the live thrust), then the stance, the flames, the proof `739a4e33`, then the tool job `live`, its proof and these notes.

## Sixth task (Builder's mail of 04:41Z)

Only the power-up's flames; all of it in `src/boss/finish/fx.ts`, commit `a2158a43`.

### Decisions
42. Height (item 1). The nine licks of `LICK.tall` are lower: 30 to 64 high (they were up to about 100), the tallest three beside the fists and behind (62, 64 and 59), the others 30 to 46; the low ground licks are 20 to 36 times a side factor. MEASURED in my harness's film view (px at 1920 by 1080, from the feet line at row 911 to the highest flame pixel): tallest flame 425 px with the faint tip counted, 401 px for the solid part; the figure's top 366 px; so 1.16 times the figure (1.10 for the solid part). Before, by the same two rules: 635 px and 521 px against the same 366. The two rules: a flame pixel is red over 225, green over 150 and red minus blue over 55 (faint tip counted) or over 100 (solid part), in connected patches of more than 3000 px.
43. Colour (item 2). The lick's edge is deep orange gold (1.5, 0.45, 0.0), its body gold (1.5, 0.75, 0.02), its core white hot (2.2, 2.0, 1.5) and narrower than it was, so the gold is not washed out; still see-through with gaps. MEASURED on the film view: the share of flame pixels that are deep orange (green under 200, blue under 110) went from 0.03 to 0.21; the mean flame colour from (251, 218, 133) to (253, 217, 122).
44. Glow (item 2). No new draw call: the glow card that was already drawn under the ring is made wider in the power-up (`GLOW`: 440 by 380, its middle 70 px behind the feet) and carries two soft things besides the ring: a warm halo round the figure and a brighter pool on the ground inside the ring. Both fall off as a bell curve, so there is no hard disc. The ring keeps its own size through the new uniform `uWide`. Outside the power-up the card is as it was. MEASURED: the air beside the figure went from (232, 224, 212) to (237, 230, 214), a far patch stayed (223, 218, 210) to (224, 219, 211). It is a soft glow, weaker than the sheet's; a stronger one washed the licks out through the bloom, so I stopped there.
45. One lick lay nearly flat on the ground at the right (its lean and its curl went the same way; it did so before this task too). Its curl is turned the other way and its lean is less; it now stands.
46. Legs (item 3): left as they are. Not a five minute change: the two legs leave the arrow's body at different places, so even knees need the leg roots moved, which touches every pose.

### Proof (my harness, not the real page)
- `proof/finish/report-t6-power.png`: the sheet, the film view before and after, and below them the side view before and after.

### Draw calls (sixth task, MEASURED, harness, film tier)
The finish alone in the power-up at 1.5: 14 draw calls, 31,088 triangles, as before. None added.

### Open
- Nothing of this task was rendered on the real page by me.
- The glow is weaker than the sheet's and the legs are not as even as the sheet's.
- The whole `npm test` was not run in this task.

### Runs of the sixth task (MEASURED, with exit codes)
On the tree of `a2158a43`, the last change to any source file:
- `npx vitest run tests/b-finish.test.ts`: EXIT 0, 23 of 23, at 04:50Z.
- `npx tsc --noEmit -p .`: EXIT 0 at 04:50Z.
- `npm run determinism`: EXIT 0 at 04:54Z ("pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders").
- `npm run bots`: EXIT 0 at 04:55Z ("bots: all clear").
- The whole `npm test`: not run.

## Order 677 (the lead's, through the brief clerk, read at 07:19Z on December 4)

47. The order reached me through `/root/brief_clerk`, not from the Builder's own hand. I took it as the lead's: the clerk is the lead's own helper in the list of agents, the session it names is Brandon's and was changed at 07:15Z, and four other helpers had already pushed `wip/` branches. It sets aside my earlier rule to push only `agent/b-finish`, for this one branch.
48. No trial of mine was running. Nothing I held was missing from GitHub except nine small scripts in /tmp; they are now in `trials/b_finish_builder/` on `wip/b_finish_builder`.
49. The acting helper's mail of November 30 (its lines in `src/boss/finish/fx.ts` on `agent/c8s-acting`): the file is mine, so no answer was owed; I did not reshape the lines.
50. Item 5 (capability notes) does not name the finish helper. I sent none.
51. Disk cleared at 07:24Z (MEASURED with `df -m /`): 12,763 MB free before, 15,356 MB after. Deleted: `out/work` (harness shots, harness build, determinism pictures), `dist`, my pictures, logs and scripts in /tmp (the scripts are saved in `trials/b_finish_builder/`), the npm cache. Kept: the repo copy and its history, `node_modules` and the browser the harness draws with (needed for any next run), the raw proof shots in `pipeline/change002/proof/finish` (120 MB, not in git; the report pictures made from them are).

## The fight director's first brief (`/root/fight_plan_judge`, read at 08:06Z on December 4)

52. It asks for facts only, by 08:28Z, and says to build, push and publish nothing. Answered at 08:08Z in ten labelled lines. The answer's own heading says 08:11Z: I wrote that without reading the clock, against the rule; corrected to the director in one low line. I took it as a request any helper may answer: it asks for nothing but what I know.
53. What I said of my role: I built the first version of `src/cursor/stand/*` and `src/boss/finish/*` up to November 28; on the laid base `940b6514` other helpers have since added 4,700 lines in 18 files there (MEASURED, git diff --stat), which I have read by interface and header only.
54. MEASURED at 08:07Z on `940b6514` in a spare worktree (removed again): `npx vitest run tests/b-finish.test.ts` EXIT 0, 23 of 23, 5 s; `npx tsc --noEmit -p .` EXIT 0, 4 s.
55. This note is committed here and not pushed, by the brief's word (written at 08:08Z).

## Building brief 1 of the fight director (read at 08:29Z on December 4)

56. My cells: the layer beams in s3 (the waking, bars 17 to 24), s7 (the hush, 42 to 45) and s8 (the finish, 46 to 55) under `src/scenes/fight/`, on wiring's scene base cut from `laid-940b6514`, branch `wip/b_finish_builder`. No old file is edited; the old drawers are called.
57. Five lines sent to the director at 08:31Z (before the 08:45Z it asked for). What I said I can block at once: his beam as the existing tube, the ball as a plain disc placed by a table in bars and beats, the machine's beam as a second tube, the dome and the white as discs, the point of light of 45.1 as the existing held ball. What I wait for: wiring's base, the fight builder's clock, the palms from acting, the bores and the core from boss.
58. Decision: I call the drawers (`makeFinishFx`, `makeTube`, `makeOrb`) with a state my layer writes, not `makeFinish` or `finishState`, which read the old film's frame (11 and 21 places, MEASURED by grep on `940b6514`).
59. Nothing built. I wait for wiring's mail with the branch and the commands. This note is local, not pushed.

## The director's rulings of 1:34 AM MT on the five lines (read at 08:33Z on December 4)

60. My cuts and stand-ins are accepted (section 5a of the new brief): the braid is out of the first pass; discs for the ball, the dome and the white; one tube for the machine's beams. The beam of the finish lies on the furrow's line, page (680,702) through (960,647) to (1952,451) (MEASURED by the wreck helper).
61. The lead's standing rules are not lifted by the director: push only on the lead's word, one branch, one folder, closed files. So from here I work locally and commit without pushing, until the lead says otherwise.
62. While I wait for wiring's base I drafted the ball's table for s8 in `trials/b_finish_builder/s8-ball-table-draft.md` (08:35Z; PICKED numbers, nothing drawn, no file of another owner touched).
63. Owed next: one line to the director when my first sequence is blocked on this machine.
64. The director's ruling of 1:42 AM MT (the left pane bursts on 16.2+; the machine comes to him at about page (275,517) in bars 18 to 24), read at 08:41Z. MEASURED by comparing the two cue sheets: 196 rows in each, three changed (16.2+, 17.1, 27.3+), none in my bars (22 to 24, 42 to 55); the pages of the hush and the finish are word for word as before. Nothing of mine changes; the draft of the ball's table stands. One thing to keep in mind for s3: the power-up now happens behind the line of the left pane (page x 372), so light of mine that travels to the machine crosses that line. No answer owed, none sent.

## The new fight, first hand-over (written 2026-12-04 08:56 UTC)

65. The base. Wiring's scene base came first as one patch on laid-940b6514 (md5 dea91efc3f8a7f5ec0c5e4f158562ead, laid here as 8fa59f40) and then on GitHub as wip/scene-fight, head 8fdcbd99 (STATED by wiring and the director, and MEASURED by me: the fetch gave that head, and src, tools and tests do not differ from 8fa59f40).
66. The branch. The lead's order 679 (STATED by the director and by wiring, each on its own) allows a plain push to a wip branch. My old wip/b_finish_builder lies on the old film's line, so by the director's rule of 1:54 AM MT my cells go to wip/b_finish_builder-fight, cut from wip/scene-fight. These notes stay on the old line. No force, no main, the old line is not merged into the fight branch.
67. The kit, src/scenes/fight/kit/beams.ts, part fight-beams. A cell hands the whole state of a frame as plain numbers in one anchor shape (shapeOf); the maker sets every value on every pose and keeps nothing. His beam is the old tube (src/boss/finish/tube.ts), called and not changed, with no target: its age is set so that the head ends on the place asked for (the old headAt turned round). It takes the live-site branch, because no old film frame is set while a scene frame is drawn.
68. Stand-ins of the first pass (the director accepted them at 1:33 AM MT): the machine's three beams are one second tube, no braid; the ball, the dome, the white and the light between his hands are plain balls. The old orb of his hands was the nearer thing for the hand light, but tests/b-finish.test.ts (the legs rule) fails when a file outside the finish takes src/cursor/stand in (MEASURED: 1 of 47 failed, EXIT 1), so the orb came out again. I did not touch the test; the director has the question, since the hero's kit will meet it too.
69. Places. Palms and bores hang on spot() of hero.ts and machine.ts in the same folder (70 and 110 pixels out, 110 over the floor, PICKED). While those cells are empty: he at page 620,640 on 46.1, back to 550,650 over bar 47, 120 pixels up over 51.1 to 51.3; the machine on the furrow's line at x 1300, four steps of 60 pixels in bar 50, carried to x 1900 over 52.1 to 54.1 (all PICKED from the choreography). Acting answered: its s7 and s8 are empty in its first hand-over, it blocks on the same places, and a palms call will come later (STATED). Boss has not answered.
70. The ball's table is in the s8 cell, a row a hit, in bar.beat names; a jolt takes 3 frames (PICKED); near him is 0.20 of the way, near it 0.86 (PICKED). His beam thins from 50.4 and is whole again on 51.1; the machine's beam is gone from 51.2; the white grows from the core over 51.3 to 51.3+ up to his hands and thins over 51.4; from 54.1 the layer draws nothing.
71. Bar 45 dropped: the s7 cell reads from the clock whether 45.1 and 46.1 are one place and then lets the hands meet on 44.4. Written, not run: UNKNOWN.
72. Runs on the fight branch tree (all MEASURED): npx tsc --noEmit -p . EXIT 0; vitest of wire-scene-fight, wire-scene-fight-on, wire-scene-place, c8s-fight-clock and b-finish, 47 of 47, EXIT 0, about 4 s; five single stills with tools/scene-frames.mjs, each EXIT 0, about 25 s each (45.3 twice, 46.3, 51.3+, 53.1). The whole npm test: not run, UNKNOWN. Draw calls of the layer: UNKNOWN.
73. Handed over: wip/b_finish_builder-fight at 96d8f7da5a4dfd1d110d02fcc29e83041f65f11f (MEASURED, git ls-remote). In it: the kit, s7 and s8. Empty: s3 (the power-up's flame comes with his body). One line each to wiring and the director; three stills to the picture critic. Seen on the stills: the layer draws on the empty page; the white does not fill the frame; the two beams are short and thick at these picked places (about 500 pixels between palms and bores).

## After the first hand-over (written 2026-12-04 09:07 UTC)

74. The director took the hand-over and ruled (1:57 AM MT): the old test tests/b-finish.test.ts is mine, and I narrow it so that files under src/scenes/fight may take src/cursor/stand in. Done as commit 923a53c7 on wip/b_finish_builder-fight, the test only. With that the old orb of his hands is back for the light between his hands (761c3729).
75. Proof that the old film is as it was (MEASURED): film frames 7000 and 12833 drawn with tools/scene-frames.mjs --film-frames on wip/scene-fight 8fdcbd99 and on 761c3729, same order, each run EXIT 0. sha256 the same on both: 0f7fed6c12ab8e53ff61863588627c88133470adfb87e641f8c9c0440438c952 and 61617d29a4de9925c2c9ec48fb272426ea39fdb644b8797d93a7d9aadf54fdf7. The second begins as the hash wiring gave for Thursday's first fixed frame (STATED by wiring). The two commits after 761c3729 touch only my s8 cell and were not hashed again.
76. The machine's places in my stand-in follow machine-places-v3, the boss helper's table of record (STATED). The boss's s8 cell (wip/b_boss_builder-fight b2fdd699) gives bores(n), three places; my cell takes the middle one where the cell has it (654d6cd0). MEASURED on a local join with b2fdd699 and boss-look's ce74b25e, thrown away and never pushed: tsc EXIT 0, two stills EXIT 0.
77. Seen on those joined stills: by the places of record the bores stand about 265 pixels before his palms on 46.1 and about 135 after the four steps of bar 50 (RECKONED), and his beam is 124 pixels across, so the struggle reads as one white ball at the machine's nose. Told to the director as a fact for his places. Mine: the ball is a fifth of the room where the room is short (93760d96, PICKED).
78. Still open: acting's new src/cursor/fight/plain.ts takes src/cursor/stand in from outside src/scenes/fight (MEASURED by git grep on 24f17f7a), so my narrowed test will fail on the join until the director rules; acting's kit has no palms call yet, and its hero cells of s7 and s8 are empty. The picture critic's note on my three stills: nothing broken; on the pale page the lights have nothing to stand against, and a later sheet must show them in the dark room with him and the machine.
79. Head handed to wiring and the director: wip/b_finish_builder-fight 93760d96a9cbed68f85b971a68ed23e1d651a5f6 (MEASURED, git ls-remote). On it: tsc EXIT 0; the four scene tests plus b-finish, 47 of 47, EXIT 0.

## The director's two rulings of 2:07 AM MT (written 2026-12-04 09:11 UTC)

80. Ruling 3: src/cursor/fight joins the folders that may take src/cursor/stand in. Commit d5b44bce on wip/b_finish_builder-fight, the test only.
81. Ruling 5: the places stay; the beams are thinner while both push. Commit 8b8fbeec, my s8 cell only: both tubes a third open from 46.1 to 51.3, which by the old tube's own rule is half its width, about 62 pixels (RECKONED; about 60 by eye on a still); the ball at most 46 pixels in radius (one and a half beams across); on 51.3 his beam opens to its full 124 pixels with the white. The ball no longer grows as it swallows the machine's beam, so that it stays inside the ruling.
82. Proof on 8b8fbeec (MEASURED): film frames 7000 and 12833, run EXIT 0, sha256 the same as on 8fdcbd99 (decision 75). tsc EXIT 0; the four scene tests plus b-finish 47 of 47, EXIT 0; two single stills (46.3, 50.4a), each EXIT 0.
83. Head named to wiring and the director: wip/b_finish_builder-fight 8b8fbeecce6a96a6901bbe2e2e54ff1cf23aca48 (MEASURED, git ls-remote). machine-places-v4 changes bars 41 and 42 only: nothing of mine moves. Palms: my picked places stay until acting pushes bars 42 to 55 (the director's word).

## The lead holds the ruling on the old test (written 2026-12-04 09:23 UTC)

84. The lead holds the director's rulings of 1:57 and 2:07 on tests/b-finish.test.ts (STATED by the director at 2:20 AM MT, quoting the lead): the old test stays as it is, its red on the scene's branches is accepted for rough passes, 923a53c7 enters no join, and a mend that serves the test's purpose without changing the test is the better one. The director takes the fault as his. My commits 923a53c7 and d5b44bce stay on wip/b_finish_builder-fight (head 8b8fbeec, not forced, not joined).
85. New branch by the director's order: wip/b_finish_builder-fight2, cut from wip/scene-fight 8fdcbd99, the five commits of my cells and kit picked onto it without the two test commits, head 1ae563d3ec7be69a70d5991f9d68ea37e0e296ff (MEASURED, git ls-remote). No file under tests differs from 8fdcbd99 (MEASURED).
86. My own decision on top of the pick: the light between his hands is a plain ball again and not the old orb, so my kit takes nothing of src/cursor/stand in and the branch is green on its own with the old test untouched. MEASURED on 1ae563d3: tsc EXIT 0; the four scene tests plus b-finish 47 of 47, EXIT 0; one still (45.3) EXIT 0.
87. Asked by the director whether the legs rule can be served with the test untouched: yes, by a new file of mine in src/boss/finish (a door that hands on the stand's maker, the rig's types and the orb), through which the scene's kits and acting's src/cursor/fight take the figure in, and a new test of mine that keeps that door shut to every file outside src/scenes/fight and src/cursor/fight. Said plainly to him: it keeps the old test's letter and moves the watch into the new test; whether that is the mend the lead means is the lead's to say. NOT built: I wait for the director's answer.

## Pass 3 of the new fight: lights, white, smoke (written 2026-12-04 10:56 UTC)

88. Between decision 87 and here the rulings were (all STATED by the director): no door file; the widened old test is taken by the lead into the pass 3 join at 8463575d (branch wip/b_finish_builder-fight-oldtest, head e331fba4) and stays red for src/cursor/fight/plain.ts alone until acting's mend; my new test tests/b-finish-plain.test.ts rides with it; nothing of either goes toward main. tests/b-finish.test.ts is the same blob 77c7048d on 8463575d and e331fba4 (MEASURED), said to the director and to wiring.
89. Head named for pass 3: wip/b_finish_builder-fight2 2998150edfbfb81b6d6866ff3220057608701016 (MEASURED, git ls-remote), on top of 0e8ef438. Files changed: src/scenes/fight/kit/beams.ts and src/scenes/fight/s8-bars-046-055/beams.ts. On it: tsc EXIT 0; six test files (the four scene tests, b-finish, b-finish-plain) 51 of 51, EXIT 0, run before a last edit of comments only; tsc EXIT 0 after that edit (MEASURED). The whole npm test: not run, UNKNOWN. Draw calls: UNKNOWN.
90. What the test stills taught (MEASURED by drawing single stills): the three flat white rounds of 47.2 were not the ball alone. Two of them were the old tube's own head round and the short thick beams. And on scene frames the old tube sank the beam to the floor, because its rise is tied to the old film's frames.
91. Mends in the kit, each PICKED. The dome is a soft round, the plain ball is gone. The shader is white only at the hot middle and falls off in a tint (ball and dome cold blue, spark warm). After the old tube's pose the kit sets the tube's uRise itself and tips the tube, so the beam runs on the slanted line between palms and bores. The old head round is left out by handing the tongues mesh a lean copy of its geometry without that one instance. The old body is called, not changed.
92. Mends in the s8 cell, each PICKED. NARROW: the beam's half width is 0.065 of the room between palms and bores, at least 12 and at most 31 pixels, the ball 1.6 half widths. This is narrower than the 60 pixels of the 2:07 ruling wherever palms and bores stand closer than about 480 pixels; told to the director as my own pick. DEEP 0.4: from 51.3 the beam's end lies past the bores toward the machine's middle, so it ends in the machine on every frame of bars 52 and 53. An end lamp (cold, 200 pixels before the beam's end) and orange sparks at the strike from 51.3.
93. The white of 51.3 (the critic called the first one a blank card): it grows from the ball over 51.2+ to 51.3, stands, and thins to 52.1. MEASURED by the mean of every third frame: grows film 12305 to 12314, whole white 12314 to 12329, thins 12332 to 12374; the hit is film 12319. That strip was drawn before acting's lift of 51.1 was joined; the white's code did not change after. Whether about 16 whole white frames are still a blank card is the critic's to rule: asked.
94. The smoke: from 54.1 two pale lumps at a time rise from his fist and stand on 55.4. The place is read from acting's fist call of the hero cell (wip/b_resume_builder 21b5c91e) plus a small picked offset; where the cell has no fist, from the palms. Placed by measure against the old film's frame 12833 with coloured test lumps (about 3 screen pixels a page pixel under the last lens, MEASURED). On my own side by side mine are whiter, rounder and a little higher and to the left than the old pair.
95. Not proved, said so to the director: on the 53.2 still the furrow is lit pale blue but the hull's seen side stays dark; the beam is still the old tube's flat white bar.
96. Not mine, said so: the embers and chips all over 12833 are the arena's old body (src/arena/finish.ts and src/arena/scorch.ts), called by no fight cell (MEASURED by search); the 300 pixels between palms and bores on 51.1+ to 52.1 are about 170 on acting 21b5c91e with boss 3e92dfa7 (MEASURED); the rockets' light and the lit rings in the bores are the boss helper's.
97. Sent to the picture critic, one sheet a strip, copies kept at /tmp/fs: six stills (46.3, 47.2, 50.3, 51.2, 52.4, 53.2; the render job EXIT 0), the white strip, the smoke one to one, the border 12832 beside 12833. Verdicts: UNKNOWN at this writing.
98. A fault of mine: one plain "git fetch origin" at about 3:04 AM MT, before the lead's ban on it reached me. Named branches only since. gc.auto 0 and maintenance.auto false are set in the local repo; no orphan pack was found (MEASURED).
99. The local join I draw on (branch tmp/room: wiring 1abdbb07, acting 21b5c91e, camera 6c3462cd, boss 3e92dfa7, boss-look d1037d2a) is thrown away at the end and is never pushed.

### Passes 4 and 5 of the fight's beams (written 12:06Z, 5:06 AM Mountain Time, December 4)

100. PASS 4 head: wip/b_finish_builder-fight2 4e793d8a (MEASURED by ls-remote). In it: the white of 51.3 no longer fills the picture; it is the ball's own burst. On 36 drawn frames (12305 to 12340) the most white was 33 per cent, on 12319 (MEASURED by script: the share of pixels whose lowest channel is over 240). The meeting point swings toward him on the track's hits of bars 47 and 48 (SWING: far 0.12, in over 3 frames, back over 20, never nearer than 0.07 of the way). The gathering light of bar 45 is wider (r 5 to 40). The smoke is grey 0.6.
101. The picture critic on pass 4 (4:25 AM MT): no whole white, BETTER than pass 3; but "Submit" was not read on 12317 to 12325, the machine's head was hidden on 12318 to 12320, the run down the beam was only half seen, and from 12329 a hard blue-white crescent stood at the beam's end. The lead's order 688: the word is readable on every frame except under his approved cannon and in the smear of a fast move. Pass 4 went as it was; pass 5 mends it.
102. PASS 5 head: cd5c84b8 (MEASURED by ls-remote), two commits over 4e793d8a (757fc574, cd5c84b8). tsc EXIT 0 and the six test files 51 of 51 EXIT 0 on each (MEASURED). Whole npm test: UNKNOWN, not run.
103. The burst, pass 5 (BURST: swell 1.8, r 100, back 70, tall 1.6): it stands 70 pixels before the bores, toward him, is taller than wide, runs through the bores into the hull over the eighth after the hit and is hidden once inside. A first try that let the hull hide all of it left 5 per cent white, nearly nothing: dropped. MEASURED on all 36 frames: most 12.8 per cent on 12319. SEEN on stills 12316 to 12322: the word reads. Not met: the machine's upright front plate left of the cap is hidden on 12318 to 12320.
104. The crescent: after the hit the beam was widened to its whole 124 pixels while only about 170 lay between palms and bores, so it stood as a short fat crescent. Now it stays as narrow as that room asks. SEEN on 12329 and 12334: a soft round end.
105. His beam in bars 52 and 53 (SHEATH: half 110, core 26, k 0.55, flare on 52.1, 52.4, 53.1, 53.2, 53.3 over 14 frames): from 52.1 the old tube is not posed for his beam; a ribbon of my own that faces the lens is drawn in its place, white-hot at its middle and falling through blue to nothing, with ripples that run along it. A first try, a halo round the old tube, read milky: dropped. The glow's fall was raised from the third to the 4.5th power so the light stays by the beam. Not met: the slabs beside it are washed by the glow, not lit from its side by a true light.
106. Not mine, PROVED by one still of 52.4 with my light switched off (EXIT 0): the pale veil over the whole wreck stands without it. Whose it is: UNKNOWN to me.
107. His hand blasts of round two (the director's order of 4:17 AM MT). The kit's shotsOf draws each as a small hot core with a falling glow (SHOT: r 15, alpha 0.8) and, where it lands, a burst of 9 frames (r 18 to 60) and sparks for 0.45 seconds; no ring. The s4 and s6 beams cells read the fight builder's shots and blasts from the hero cell and the boss's struck from the machine cell, each only if it is there; without them nothing is drawn and nothing breaks. Drawn once for bar 29 with the fight builder's two hero files patched in locally (never committed by me): bursts at the knee on 29.1 and 29.1+ SEEN. 38.1 and 38.2: NOT DRAWN; they stand on the fight builder's picked places until the boss gives struck in s6.
108. The smoke, reversing decision 94: the director's word of 4:31 AM MT, nothing of it on 12832, so the cut to Thursday's 12833 does not jump. It thins from 55.3 and is gone by the eighth after 55.4. SEEN: small grey lumps on 12804, none on 12818. Lumps are smaller (r 6.5 to 9).
109. Bar 45, the director's word of 4:39 AM MT (the light lay on his face): the lamp of the hand light now stands 110 pixels before his hands and 24 over the floor and its power is capped at 1.2 (LAMP). Drawn only under the old wide lens, where he is about 60 pixels tall: his face is NOT PROVED.
110. The disk rule (the lead's order 687): free space is read before every draw; under 850 MB none is started. Mine read between 14548 and 14626 MB (MEASURED). Order 691: a proof is attached once, to the picture critic only; others get md5, size and head.
111. Sent to the picture critic at 5:04 AM MT, one file a strip, copies kept at /tmp/fs: the burst film (md5 ec93ef5c), the beam sheet (b9e04ce3), the shots sheet (b276ee6f), the smoke sheet (ab748f8b), the gathering sheet (46b80f18). Verdicts: UNKNOWN at this writing.
112. The local join now also holds boss bd01ab3f and boss-look 211fafd7. On it, from about 12322, the boss's new head shows the machine bare and low: his, not mine.
113. Written 12:13Z, 5:13 AM Mountain Time. Bar 45 again, the director's order of 5:05 AM MT: drawn under camera d2937631 with acting 907201c1 (joined locally, tsc EXIT 0, each draw EXIT 0). Found on cd5c84b8 under that lens: his face washed, cracks faint, because the gathering's wide glow was drawn over him. Mended in 5821d9b9 (MEASURED by ls-remote; tsc EXIT 0, six test files 51 of 51 EXIT 0): the wide glow is drawn 60 pixels further from the lens than the ball stands (BEHIND), so his body hides it; only a small hot core (GLOW.core) is drawn between his hands. SEEN on the new stills: his cracks are dark lines and the black rim at his tip is whole. Not met: from the high lens his fists half hide the ball, so the gathering reads mostly as the light growing on the floor. One sheet, new over before, to the picture critic (md5 333575e3); the 5:04 gathering sheet is withdrawn. Verdict: UNKNOWN at this writing.
114. The director at 5:05 AM MT took the pass 5 burst: the upright front plate hidden on 12318 to 12320 is allowed (a burst may cover plating for three frames, never the word). The veil on 12462 is asked of the arena helper and the wreck.
115. Written 12:32Z, 5:32 AM Mountain Time. The director's polish order 8 of 5:16 AM MT (pass 4 rated 7 of 10 with picks, 6 base, by three critics on stills). Mine: point 1 (bar 46), point 3 (the beam ends on something), point 2 (answer whose the orange pane is), point 8 (5821d9b9 as built).
116. Point 2: the orange pane of 30.3 to 31.2 is not mine (READ: in pass 4 my round two cell is empty; in pass 5 it draws only blue-white soft rounds). Said in one line at 5:18 AM MT.
117. Point 1, bar 46 (FIRE: hits 46.1, 46.1+, 46.3+, 46.4, 46.4+ from the clock's map of the bar; up 2 frames, down 16; ball 0.7 larger, 0.05 of the way toward him; beam half again as thick). A first try raised the old tube's power: no good, a short thick tube draws as a round (the three rounds of bar 47 again). So through bar 46 his beam is the kit's own band, as in bars 52 and 53: core 34 pixels in half width on 46.1, 20 by 46.3; and the gathered light of bar 45 is carried on at his hands (radius 34), gone by 47.1. Drawn, EXIT 0. SEEN on 46.1: thick and bright. Not met: under the old far lens the ball's swell is hard to read.
118. Point 3, bars 52 and 53 (CAP: near 20, z 75, r 30, from 52.1 by 52.3): the beam's end, its round head and the sparks ride the button's cap. A first pick (the boss's HULL.button.z, 133 over the floor) ran the beam over the cap; 75 was picked by eye from stills. Drawn at 52.2, 52.3, 53.1, 53.3, EXIT 0: the head lies on the cap on each (SEEN). The height is a pick, not read from the boss's body.
119. Head: wip/b_finish_builder-fight2 42f12047 (MEASURED by ls-remote); tsc EXIT 0, six test files 51 of 51 EXIT 0. Two sheets to the picture critic only (md5 f545c312, 02606a07). Verdicts: UNKNOWN at this writing. The lead's order 699: every merge commit carries the trailer once, set before the push; a pushed commit is never amended.

Written 14:09 UTC, December 4 (decisions 120 to 129, the director's polish order 9 toward pass 6).
120. The picture critic at 5:35 AM MT: bar 45 face TAKEN AS A STEP, fault "the gathering ball is not seen" (his fists hide it); bar 46 NOT TAKEN (needs the camera's near view); the kill cap no step, the word read on none. The director at 5:36: lift or enlarge the ball; the beam's head BESIDE or under the word from 52.3. The boss at 5:36: the cap stands at stand(n) of the machine's cell, 65 pixels over the floor (62 to 68 MEASURED, 52.1 to 53.3; thrown from 54.1).
121. The director's polish order 9 of 6:30 AM MT: pass 5 (join 0811367c) rated A 8, B 7, C 7; the sheet critic 6 of 10 (6:48). Mine: (1) the blow of 51.3 is one white picture that covers the machine: make it three pictures at the point of impact, off the word, the machine readable in the first and last; (3) the white bloom of 46.1; (2) and (4) one line each on the smear of 54.2 and the flat face of 54.4. Heads to wiring by 7:25 AM MT.
122. The one-liners, sent 6:40 AM MT with proof: with my bars 46 to 55 cell off, frames 12633 to 12689 are equal (no pixel over 8 levels, MEASURED): the smear of 54.2 and the flat face of 54.4 are NOT MINE. READ: ROOM_LIGHT.last 0.78 in kit/room.ts and ROOM_HIS_LIGHT ends 54.1 to 54.2 (the arena's). The bloom of 46.1 IS MINE.
123. Joined locally on wiring's 0811367c (branch tmp/room6, never pushed). FOUND: under the camera's near lenses of pass 5 my burst of 51.3 and my beam of bar 46 were far too large (both were sized for the old far lens).
124. The flash (FLASH: back 20, r 42, 62, 40, alpha 0.45, 1, 0.4): three frames from 51.3 at the mouth of the bores; the old burst code is gone (BURST.swell is still read). A FAULT OF MINE: the first build drew no flash, because the acted frame is not always a whole number and the list was read with it; mended with a floor. RULE FROM NOW: floor the acted frame before it picks from a list. MEASURED on 12319, 12320, 12321: white share 5.6, 11.6, 5.8 per cent (the middle one was 18.5 at radius 88 and reached his fists). The word is not in this lens on 51.3 at all, with the flash or without it (SEEN on 12318, 12322).
125. Bar 46 (FIRE: core 14 and 14 in half width, light 2.2, k 0.4, root r 10, lamps 0.3; the kit takes a share of the lamps, and its white lamp is 3, was 4.5; DOME_K 0.2): the bloom of 46.1 is gone, white share 6.5, 13.0, 12.4 per cent on 11690, 11693, 11696 by my count (all three colours over 240), 5.1, 9.6, 9.0 by the critic's. NOT MET: the ground under the beam is as pale on 11693 and 11696 as in pass 5 (the critic's mean 236, 233).
126. The kill (CAP: near 62, z 50, r 20, from 52.1 by 52.3): the beam's head lies on the cap's near wall, under the word, at the boss's measured place. SEEN on twelve of 24 pictures, 12405 to 12543: "Submit" reads on each. Bar 45 (GATHER r 8 to 62; the kit draws the hot core 30 nearer the lens, FRONT, the wide glow still 60 behind): a white ball over his fists, growing 11605 to 11671 (SEEN on eight of 12).
127. Heads (MEASURED by ls-remote): 13bed835 at 6:54 AM MT, then f06abb8c at 7:09 (the middle flash smaller, the beam thick to the end of bar 46) on wip/b_finish_builder-fight2; tsc EXIT 0 and six test files 51 of 51 EXIT 0 on each. Named to the director and to wiring.
128. Proofs, once each, to the picture critic only: flash sheet md5 3c7d5e50 (1525769 bytes), bar 46 sheet 5b23e3d7 (1264352), kill film 931b331b (5050030), bar 45 film b2e9bd4d (1727935), sheet of the newer head 46a532db (1472810). Verdicts at 7:01 AM MT: flash TAKEN AS A STEP, "not yet a hit seen to land" (a plain soft disc, no rays or pieces, the machine unmarked after); bar 46 TAKEN AS A STEP for 46.1. On the films and the last sheet: UNKNOWN at this writing.
129. Tried and taken out: the kit's sparks thrown from the frame after the hit of 51.3 (four frames ahead): nothing read on 12320 to 12324 (SEEN), and it moved the sparks of bars 52 and 53 that the kill film proves, so it is not in the head. OPEN for pass 6: rays or pieces at the hit of 51.3; the pale ground of 11693 and 11696; the strike of the button on 55.1 is not read; a pale disc in the sky on 12493 and a haze on 12521; the red streak from the machine's eye is not mine.

Written 15:32 UTC, December 4 (decisions 130 to 137, the director's polish order 10 toward pass 7).
130. Pass 6 (join 8f3e2c5f; my three files in it equal f06abb8c, READ by diff) rated A 8, B 8, C 8 on stills. The director's polish order 10 of 7:58 AM MT; mine is point 5: on 51.3 "the hit seen to land, sparks and a kick of the hull, the word clear, no white-out". And his word of 7:23 for the pass after 6: the pale blaze of 46.1 (the arena MEASURED that it is not the room's lamp). Heads by 8:50 AM MT.
131. Asked at 7:54 whether the curtain of pale streaks on film 8847, 8869, 8875 (bar 21) is mine: NO. My cell for bars 17 to 24 is "export {}" and the kit is called only by the beams cells of s4, s6, s7, s8 (READ). Nothing of mine touches his opacity anywhere.
132. FOUND: the camera's lens of a bar changes from pass to pass, and my sizes were page px, so each pass they were a white-out or a speck. RULE FROM NOW: what must be a share of the picture is sized as the lens sees it. The s8 beams cell calls the camera's cell of its own folder (its exported lens of the frame; nothing of his is changed) and reckons how many picture px a page px is at a place (seenAt). On pass 6: 4.8 at him on 46.1 and 9 at the ball (the lens looks along the beam), 3.4 from 46.3+, 2.8 on 51.3 (MEASURED by a throwaway test, not kept).
133. The hit of 51.3. The kit's sparks come one after another over half a second (READ), which is why the trial of decision 129 showed none. The kit's sparks take a burst (fast, big, life): all thrown at once, once. HIT: lead 3 frames, radius 26 picture px, 1100 picture px a second at the slowest, gone by 51.3+ when the sparks of the strike take over unchanged. FLASH: seen 170, 190, 160 picture px in radius, 40 px back toward him. MEASURED: white share 3.9, 8.1, 3.7 per cent on 12319 to 12321; SEEN: "Submit" reads beside the flash on all three; the sparks are a small cluster above his beam on 12323 and 12326. NOT MET: the kick of the hull (the boss's body; said to the director at 8:02); a spray across the picture.
134. The blaze of 46.1. MEASURED on 11693 with my cell on and off: the floor right of him 241/239/234 on, 164/152/135 off, and the same with the beam cooled or the dome off: so the floor's white is my lamps; the sky's is the picture's glow on my beam's white (threshold 1.5, knee 0.5, READ in src/post; the band gave up to 1.6). The kit takes a share on its own white (cool: the band, the ball, the light at his hands). FIRE: lamps 0.3 to 0.08 and cool 1 to 0.45 by how near the lens is to the ball (near: 3.6 to 5.5 picture px to a page px); DOME_K 0.1. MEASURED on 11696: floor 218/204/186, sky 119/128/139, white share 2.6 per cent (pass 6: 245/242/236, 160/168/177, 17.3). NOT MET in full: a grey haze in the sky round the ball. A first try cooled the whole bar: his beam went thin and grey on 11762 to 11790 (SEEN), so it is by the lens.
135. Head: wip/b_finish_builder-fight2 2521d43d (MEASURED by ls-remote) at 8:29 AM MT; tsc EXIT 0, six test files 51 of 51 EXIT 0. Named to the director and to wiring (with the new import of ./lens said).
136. Proved by hash on old frames, join 8f3e2c5f with and without the new head: film 12433 (52.3), 11919 (48.1), 11662 (45.4) are the same file, md5 d824fa18, 76d4ffb1, b6037a3c (MEASURED, draws EXIT 0).
137. Proofs, once each, to the picture critic only: hit sheet md5 e8ed5e7b (1540918 bytes), bar 46 sheet 806cd06b (1308730). Verdicts: UNKNOWN at this writing. Still open: rays or a wider spray at 51.3; the haze round the ball on 46.1; the strike of the button on 55.1; the pale disc on 12493 and the haze on 12521.

Written 15:47 UTC, December 4 (decisions 138 to 145, the picture critic's read of 8:35 AM MT and the director's ruling of 8:42).
138. The director at 8:33 AM MT: head 2521d43d TAKEN, "sizing by the lens is the right mend"; the hull's kick is the boss helper's (his switch KICK: 29, 16, 7, 2 pixels back on film 12319 to 12322, none from 12323, STATED by him, head bb61919e). My strike, flash and sparks read his bores on every frame, so they move with the shove by themselves (READ, not drawn against his head).
139. The picture critic at 8:35 AM MT: both sheets TAKEN AS A STEP. Hit 51.3 (e8ed5e7b): the hit seen to land YES, the word clear YES, no white-out YES, sparks HALF: on 12323 to 12330 a small cluster of pale round dots hung above the beam near his end and read as motes. Asked: the sparks thrown from the beam's head, away from him, falling. Blaze 46 (806cd06b): ground and sky keep their colour YES, the beam the brightest YES; faults: on 11762, 11776, 11790 two beams joined with a plain seam at the middle; the haze round the ball on 11696 stands; his arrow half behind his gloves on 11693, 11696 (the lens and his pose, not my layer). Asked: one beam, no seam.
140. CURE 1, the sparks. The kit's burst takes two more numbers, both optional: split (the sparks leave in two fans that keep this many radians clear of the line they are thrown along) and heavy (they fall this many times as fast). The s8 cell throws them from the bores, along the beam's own way (the old angle turned half round), split 0.5, heavy 3, radius 15 picture px, 900 picture px a second: so none flies down the line the cap and its word lie on, and none hangs near him (PICKED).
141. CURE 2, one beam. Through bar 46 the machine's beam is the same band as his (the kit's sheathIts; the old tube is hidden while it stands), its ripples running the other way; from 47.1 both are the old tube as before (PICKED).
142. Head e822194e (MEASURED by ls-remote) at 8:41 AM MT, one commit over 2521d43d, two files; tsc EXIT 0, six test files 51 of 51 EXIT 0. Sheet to the critic once, md5 fa1f4262 (1411231 bytes): SEEN on 12323 and 12326 the sparks at the beam's head, none near his end, the word read; NOT MET: they are small and none is left by 12330; SEEN on 11762, 11776, 11790 one white line with the ball's knot on it. The director TOOK it for pass 7 at 8:42.
143. The director's ruling of 8:42 AM MT: the flash begins ONE frame later (12320, not 12319), same size and length, so the frame of contact shows the bores, the sparks and the hull's shove before the white. Done as one number, FLASH.late 1 (an offset in frames from the clock's 51.3, no frame typed). Head b6ffa8d4 (MEASURED by ls-remote) at 8:43 AM MT, one commit over e822194e, one file; tsc EXIT 0, six test files 51 of 51 EXIT 0 on my branch.
144. Proved by hash on old frames, join 8f3e2c5f with e822194e and again with b6ffa8d4: film 12433, 11919, 11662 are the join's own, md5 d824fa18, 76d4ffb1, b6037a3c each time (MEASURED, draws EXIT 0). Drawn 12319 to 12323 on b6ffa8d4: white share 1.8, 3.9, 8.2, 3.8, 2.7 per cent (MEASURED); 12319 has no white and the machine stands whole; the word reads on all five (SEEN). Sheet to the critic once, md5 6f2539f4 (1308680 bytes). NOT MET: my sparks are not seen on 12319 at this size; the third flash picture lies on 12322, the last frame before the cut of 12323.
145. FOUND on the join's tree (8f3e2c5f), with or without my files: tests/b-finish.test.ts and tests/b-finish-plain.test.ts each fail one test, the standing figure taken in through cursor/fight/plain.ts (MEASURED, exit 1); on my own branch all 51 pass. Not a file of mine; said to wiring and to the director. Still open: a wider or larger spray or rays at 51.3; the haze round the ball on 46.1; the strike of the button on 55.1; the pale disc on 12493 and the haze on 12521. Verdicts on the two films and on the two new sheets: UNKNOWN at this writing.

Written 15:59 UTC, December 4 (decisions 146 to 150, after the director's word of 8:47 AM MT and the picture critic's read of 8:48).
146. The director at 8:47 AM MT: b6ffa8d4 TAKEN for pass 7 and named to wiring; no sparks seen on 12319 and the third flash picture on 12322 before the cut are noted as known faults for the lines beside the film; no change before the join.
147. Asked by him whether the pale cloud at the pink slab's tip from film 12559 is mine: NO. Drawn on join 8f3e2c5f with my whole s8 beams cell off (a throwaway line, taken out again; the tree read back equal to my head) the soft warm round stands the same: 235/195/139 at its middle against 237/199/146 with my cell on; with only my sparks off nothing there moves (MEASURED on single stills, draws EXIT 0). Not read beyond my lines.
148. The picture critic at 8:48 AM MT on sheets fa1f4262 and 6f2539f4: flash one later a step (12319 shows the beam on the joint with no white, the word read on all five); one beam YES at the sheet's size; sparks: away from him YES, thrown and falling HALF (about fifteen points of 2 or 3 pixels on 12323, eight on 12326, no direction told). Next asked: each spark a short streak along its path, three frames running at the draft's own pixels.
149. CURE, the streaks. The kit's burst takes one more optional number, streak (seconds): a spark of a hit is drawn out along its own way on that frame, as the lens sees it, as long as it flies in that time; the soft round's shader takes the way (uWay), and with none it draws the same round by the same line as before. The s8 cell asks 2 frames (HIT.streak, PICKED; 1.5 was tried and read too short on 12323). Only the burst of 51.3 to 51.3+; the sparks of bars 52 and 53 and the smoke are as they were.
150. Head 7c33137f (MEASURED by ls-remote) at 8:58 AM MT, one commit over b6ffa8d4, two files; tsc EXIT 0, six test files 51 of 51 EXIT 0 on my branch. Proved by hash on join 8f3e2c5f: film 12433, 11919, 11662 the join's own (md5 d824fa18, 76d4ffb1, b6037a3c), and 12319 and 12322 the same files as with b6ffa8d4 (MEASURED, draws EXIT 0). Sheet to the critic once, md5 1fc44938 (1127326 bytes), 12323 to 12328 one pixel to one: SEEN strokes at the beam's head that turn down and fall, the word read; NOT MET: thin, nearly round on 12323, faded by 12328, two or three cross the cap's left edge. Named to the director and to wiring as the head for the pass after the join; b6ffa8d4 rides pass 7. Verdict on this sheet: UNKNOWN at this writing. Still open: the haze round the ball on 46.1; the strike of the button on 55.1; the pale disc on 12493 and the haze on 12521.

Written 17:27 UTC, December 4 (decisions 151 to 157; held local with commit 014f3d11 until the director says push).
151. The picture critic at 9:00 AM MT on the streaks sheet 1fc44938: a step; thrown and falling YES on 12325 to 12328; faults: round points on 12323, 12324, faint on 12327, 12328, one or two cross the cap's left end. Next, small: 12326 to 12328 half again as bright; none across the cap's orange.
152. Wiring at 9:03 AM MT: pass 7 is wip/b_wire_builder-fight-7, head a5f58cf2 (STATED), my head b6ffa8d4 in it as files.
153. Order 712 (10:10 AM MT): nothing is mailed to the lead but the pass film, through the director; proofs go once to the picture critic; to the director words only with name, bytes and md5. The records clerk's asks (10:13, 10:17): its folder does not exist on my machine; my 37 sheets and films of today are hard linked in /home/user/workspace/finish-held (outside the git tree) with a list of bytes and sha256; of the three files it named (f012490, f011633, f012333 by bytes and sha256) none stands on my machine: NOT HELD, said so.
154. Order 714 point 5 (10:18 AM MT), what lies in no pushed line: answered in one line at 10:21 (two uncommitted files, /tmp/fs with 776 stills, 4 films and the sheets, three small tools, nothing else); "push nothing new because of this question", so the next head is held local.
155. CURE for the critic's ask of 9:00. The kit's burst takes two more optional numbers: fan (how wide each of the two fans is, radians; left out, as before) and glow (the power by which a spark dims; left out 1.2 as before). The s8 cell: split a quarter turn, fan 0.5, glow 0.8: the strokes leave the head sideways, from square to the beam's way to half a radian back of square, so none flies on over the cap, and they stay bright to the end. Tried: fan 0.25 read as one thin drip, dropped. SEEN on 12323 to 12328: bright falling strokes under the head, none on the cap's orange, the word read. NOT MET: the far fan stands above the beam as five or six round points.
156. The boss helper at 10:19 AM MT: behind his trial switch TALL (off in every pushed head) his s8 spot rises with the lifted hull, 57 standing, up to 182 from 52.4 to 53.3, back by film 12575 (STATED by him), by the director's ruling that his beam follows it up. FOUND in my lines: the beam's head, its round and the sparks of the strike took their height from my own CAP.z (50) from 52.1 to 54.1 (film 12376 to 12603) and would not have followed. MENDED: the head's height is CAP.z plus what his spot stands over its own height on the hit of 51.3, read from his cell on every frame (no number of his typed); 0 while he lifts nothing. READ, not drawn against his trial. Said to him and to the director.
157. Local commit 014f3d11 on wip/b_finish_builder-fight2, one over 7c33137f, two files, NOT PUSHED; tsc EXIT 0, six test files 51 of 51 EXIT 0. Proved by hash on join 8f3e2c5f: film 12433, 11919, 11662 the join's own (md5 d824fa18, 76d4ffb1, b6037a3c); 12319 the same file as with b6ffa8d4; 12322 differs in 11 pixels by one step of 255 (a spark's edge, not seen) (MEASURED, draws EXIT 0). Sheet to the critic once, md5 b2da7de1 (1124156 bytes). Verdict: UNKNOWN at this writing. A FAULT OF MINE in the mail of 8:46: I wrote that two tests fail on the join's tree "with or without my files"; I ran it only with my files laid over, so "without" is UNKNOWN. Still open: the far fan's round points; the haze round the ball on 46.1; the strike of the button on 55.1; the pale disc on 12493 and the haze on 12521.
