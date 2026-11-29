# The standing arrow's acting in the finish

Order of 20:38Z, November 29 (the Builder). Written 21:02Z. Branch `agent/k-acting`, from `agent/k-charge` 3d427a77.
Files changed: `src/boss/finish/acting.ts`, new `tests/k-acting.test.ts`, this note and two pictures. No config number, no cut or content file, no sound, nothing spent.

## The film's marks

- MEASURED (the page's own marks, read from the film run of the boss unit): thrust mark at film frame 9801, fire 9837, the beam's end 10045, the walk mark 10069.
- STATED in the order: "beam until about 10030". MEASURED: the end mark is 10045 and the beam is closed 19 frames later.

## What the figure does now, on the film's marks

All numbers MEASURED from `finishState` at 60 frames a second, in the figure's own px (the film draws it 1.5 times that).

1. Charge (to 9801): the hip stands 4.5 px lower and the feet 9 px wider at full charge than the pose sheet's charging pose; the tremble goes from 0.1 to 0.85 with the charge; the hands shake by 0.3 px at no charge and 2.7 px at full charge; each hand's grip opens and closes by 0.3 out of step with the other and the hands circle the ball by 1.7 px.
2. Wind-up and thrust: 9801 to 9808 the hands draw back from x -33 to -46 and the body leans back from 0.23 to 0.36 (7 frames); 9808 to 9813 the hands go out to x 57 (under 5 frames), 7 px past the hold; back at the hold's 50 by 9819.
3. Fire: the beam is there at 9838; at 9839 the lean is +0.17 (thrown back; it was -0.12) and the hip 7 px back; both feet have skidded 10 page px by 9839, 20 by 9842, 32 by 9858; from 9849 it leans forward again, -0.31 by 9867 (the pose sheet's firing pose has -0.2); arms rigid (strain 1), the hands shake by 2.6 px at first and 4 px after 1.2 s; the body's tremble is 0.85 to 0.95 and its puff flutters by 0.12; the back foot lifts and steps back at 9885, 9916, 9949 and 9985, the body creeping back toward it before each step; a whole shove (57 page px) is given by the end.
4. The beam dies (10045): tipped forward to lean -0.46 by 10057; the front foot lifts at 10054 and lands 11 px further forward at 10064, the hip at its lowest (17.6) there; the arms fall and the shoulders drop by 10080; one breath from 10079 to 10115, then the ordinary quiet breathing.

The live site: a charged shot let go (thrust mark on the fire mark) has no wind-up, as the page's rule asks: the hands are in front within 5 frames, 2.5 px past the hold. A plain click (the small blast) winds up for 7 frames after the click and thrusts in 5. The recoil, the lean into the beam, the shake, the steps and the end are the same code on every path; the recoil of a small shot is 0.55 of a full one, its shake and skid in the shot's own share.

The beam leaves from between the hands with the shake it had before (2.5 px), not the harder one: the beam is the boss helper's.

## Pictures

- `proof/k-acting/acting-sheet.png`: 1200 by 900, before above and after below, film frames 9790 to 9900 (16) and 10012 to 10072 (8), cut out of 1920 by 1080 frames drawn by `camera-frames.mjs` at the draft tier. Before: 3d427a77. After: this branch's code commit.
- `proof/k-acting/acting-close.png`: 1200 by 600, six of those frames at half the film's size.
- MEASURED: the figure is not at real size on either. In the close views it stands about 450 px tall in a 1920 frame; the sheet shows it at 0.18 to 0.42 of that, the second picture at 0.5. 24 pairs at real size do not fit under 1.15 megapixels.
- MEASURED by eye on the sheet: frame 10000 does not show the figure (the top view has not reached it), so the last row starts at 10012 and runs on to 10072, where the tip and the catch are.

## Not done, not known

- UNKNOWN: how the shake, the flutter and the four steps read in motion. No clip was drawn (the camera helper draws the clip); stills cannot show them. The steps fall between the frames of the sheet and are held by the test only.
- Not done in the film: the one breath. MEASURED: the walk mark comes 24 frames after the beam's end and the walk has taken the whole pose over by 10093; the breath runs 10079 to 10115, so the film shows at most its first frames, mixed with the first step. It plays whole on the site wherever the walk comes 1.2 s or more after the beam's end. The marks are the page's, not mine to move.
- Not done: the tip, the catch and the drop are squeezed into the 24 frames before the walk mark. With a later walk mark they could be given more time.
- The recoil frames (9839, 9842) show the film's own motion blur as a doubled edge on the body.

## Order ACT-2, evidence only (21:30Z, 29 November)

No code changed. All pictures below are the figure alone, drawn by the finish harness page (the call `finish-shots.mjs` uses) seen at a right angle to its own plane, from the film's own input of each frame (read out of the film stage at e47a737d), one sample a frame.

- MEASURED: size. The figure's dark parts span 369 by 341 px in the harness frame 9839 and about 330 px in height in the film's side view of the same frame, so the harness is at about 1.04 of the film's size. The clip is at 1.0 of the harness, the sheets at 0.75.
- Clip (not committed, sent with the mail): 840 by 540, h264, 60 a second, silent, 341 frames 9780 to 10120, 3.86 MB, after only. The crop is fixed on the floor: each frame is shifted by the figure's own slide, so the skid and the walk show as movement. The before clip was not drawn: one frame takes 2.5 s, so it costs about 14 minutes more, over the 5 allowed.
- `proof/k-acting/act2-recoil-a.png` (1200 by 900, frames 9836 to 9844) and `act2-recoil-b.png` (800 by 600, frames 9845 to 9848): every frame of the recoil at 0.75. Two sheets, because 13 whole figures at 0.75 do not fit under 1.15 megapixels. On these two the crop follows the feet; each tile names its lean and how far back it has slid in page px.
- MEASURED: the recoil's lean is +0.17 at its top (frame 9839), up from -0.12 at 9837: a swing of 0.29 in two frames, with the hip 7 px back and both knees folding. The 0.46 of the first note is the push put in before the brace takes it back, and -0.46 is the forward tip at 10057, after the beam.
- `proof/k-acting/act2-steps.png` (1200 by 900): the four back-foot steps, each with the frame before, the named frame, the frame after and the top of the lift, at 0.75, crop fixed on the floor.
- MEASURED: the named frames are the start of each lift (0.6 to 1.6 figure px). The top comes three frames later and is 3.4 to 3.5 figure px, about 14 px on a 1920 frame; the foot goes back 5.4, 4.5, 3.5 and 2.5 figure px. On the sheet the lift can hardly be told from the frame before. This is a weakness, not a fault: the code does what it says.
- STATED: the body of the arrow acts by its lean, its hip, its stretch and its tremble, the legs by the fold of the knees and the steps. There is no face.

## Order ACT-3 and ACT-3b, third pass (22:16Z, 29 November)

Code: `src/boss/finish/acting.ts` and `tests/k-acting.test.ts` only. No material, no camera, no rig, no mark of the page was touched. `LAST.wait` and `LAST.speed` are as they were.

The marks, all in one place at the top of `acting.ts`, in seconds after the beam leaves:

- `SEEN.until` 0.9: the camera stays behind the figure until then (its cut to the rise, film frame 9891). If the cut moves, this one number follows it.
- `SEEN.land` 0.11: step 2 has landed that long before the cut.
- `SEEN.hot` 0.38: the shudder is strongest until then (film frame 9860).
- `GIVE.at`: the four steps at 0.02, 0.34, 1.2 and 2.0 of the beam's time; the second is worked out from `SEEN`, the last two play on the site only.
- `GIVE.lift` 9, `GIVE.dip` 3.5, `GIVE.step` 0.17, `SHUDDER.hz` 13.5.

What changed:

- Recoil. The kick dies as a square from the snap, the brace comes in from 0.1 to 0.4 s, the arms give 16 px at the kick. MEASURED on the film's inputs: lean -0.12 at 9837, +0.17 at 9839, 0.01 at 9842, -0.22 at 9848, -0.37 at 9855, settled at -0.32 by 9864. The body is leaning into the beam again 9 frames after the snap.
- Steps. MEASURED: step 1 lifts 9845 to 9854, top 9.0 figure px at 9849, lands 9854; step 2 lifts about 9875 to 9884 and lands about 9885. The foot goes back 9.0, 8.7, 8.0 and 7.7 figure px. The hip dips 3.5 figure px on each landing.
- The lift limit of the finish stage is named, not moved: `tests/b-finish.test.ts` line 205 holds each foot to `WALK.lift` (3 figure px, `src/cursor/stand/rig.ts` line 180) from the walk mark on only. The steps come before the walk mark, so the limit does not meet them.
- Shudder. The whole figure tips at 13.5 a second, the hands with it, strongest until `SEEN.hot`, weaker after, and again at each of the boss's five breaks. It is added after the beam's origin is worked out, so the beam is as steady as before.
- Charge. The hip sinks 8 px (was 4.5), with more lean and wider feet.
- Breath. The standing breath under the walk is gone. The breath on the knees is deeper (hip 5.5, stretch 0.1), film frames 10277 to 10313.

Proof. The sheets are on the scratch branch `agent/k-acting-shots` (this branch merged with the camera's cuts and the dark room; never merged back here), in `pipeline/change002/proof/k-acting/`, film frames from the film's own camera at the draft tier, before above and after below, crops on the figure at the film's size:

- `ba-recoil-1.png`, `ba-recoil-2.png`: 9837 to 9848, every frame.
- `ba-steps.png`: steps 1 and 2 at start, top, landing and dip.
- `ba-end.png`: 10045 to 10117. `ba-knees.png`: 10236 to 10314.
- `ba-outline-count.png`: the count asked for in ACT-3b.

The count. A model of the body's outline and the two hands is laid through the film's camera of each frame onto 1920 by 1080, and the pixels that differ from the frame before are counted. It is a model, not the drawn pixels; the drawn body is about a tenth larger.

- MEASURED, film's camera, median changed pixels a frame: 9838 to 9848 before 36,865, after 32,914; 9849 to 9891 before 12,305, after 10,893; least 2,566 before, 2,428 after.
- MEASURED, camera held still at 9860 (the figure's own change): 9838 to 9848 before 15,168, after 14,863; 9849 to 9891 before 4,567, after 5,730; least 741 before, 479 after.
- STATED: by this count the figure was never still, and the camera's own shake changes the outline two to three times more than the acting does. With the film's camera the third pass does not raise the count. The count does not tell whether an action reads; the next two numbers do more.
- MEASURED, height, camera held still: the tip of the arrow goes 32 px lower on the 1920 frame at the landing of step 1 (331 at 9853, 363 at 9855) and 50 px lower at step 2 (326 at 9883, 376 at 9887). Before, it stayed within 332 to 337 from 9883 to 9889.
- MEASURED, sideways, camera held still, tip's x with a five frame mean taken off: 9861 to 9889 mean 3.0 px after, 0.9 before; 9842 to 9860 mean 4.7 px after, 3.5 before.
- MEASURED, size: by 9889 the figure has come 22.7 figure px toward the camera (skid 4.6, steps 9.2 and 8.9).
- NOT MET, the feet: the catching (back) foot lies at about (1876, 1317) at the top of step 1 and (2029, 1450) at step 2 on a 1920 by 1080 frame, so below and right of the frame. Only the front foot is in view. Acting cannot bring it in; the framing is the camera helper's.
- UNKNOWN: how it reads in motion. No clip of the film's shot was drawn.

## Order ACT-4 (23:05Z, 29 November)

Point 1, the moment the beam leaves. MEASURED before this change, on the film's own inputs, from 0.00001 s before the fire mark to the mark itself: stretch 1.000 to 0.988, puff 0.15 to 0.27, tremble 1.05 to 0.85, the hands 0.3 to 0.8 figure px, the ball 14 page px forward. From the mark on, the plane fell back from the blast at its fastest in its first frame (rise 0.800 to 0.726 inside the open shutter of that frame).

- Changed: `FIRE.join` 0.05 s (three frames): the harder shake of the arms, the flutter of the edge, the tremble and the beam's place ahead of the hands come in over that time from what the held thrust had. `FIRE.back` 0.12 s: the plane falls back from rest. MEASURED after: no number of the pose moves by more than 0.02 across the mark, the ball by less than 0.05 px, on the film's path, on a charged shot let go and on a click; rise 0.800 to 0.797 inside the shutter of the mark's frame. Held by a new test in `tests/k-acting.test.ts` (15 tests).
- The lean, the hip, the steps, the shudder and the heights of ACT-3 are not changed. The plane reaches its full fall back 7 frames after the mark and no longer in 4; that is the one thing of the recoil that moved.
- MEASURED, the model outline on the 1920 frame, farthest move of any outline point between the two draft samples of one frame (frames named as `camera-frames.mjs` names its files; the fire mark is the start of 9838): 9838 before 10 px, after 11 px; 9839 before 51 px, after 56 px; 9840 18 and 19; 9841 11 and 15.
- NOT MET on 9839: its two outlines are the kick itself (lean +0.045 to +0.105 between the two samples of that frame), not a restart. The draft tier draws two samples a frame, so a move of 50 px shows as two figures. Point 3 of the order holds the recoil as it is, so the kick was not slowed. MEASURED for a slower kick, not committed: `FIRE.kick` 0.07 s gives 26, 11, 31, 33, 16 px over 9838 to 9842; 0.1 s gives 30, 5, 16, 27, 29.
- MEASURED, why two outlines and not a smear: the film's stage moves in steps of 1/240 s (the view times of three samples inside one frame came out as 36.55833, 36.56250, 36.56667), and the shutter is open for 1/120 s, so every film frame holds two states of everything, at any tier. `act4-fire-mark.png` shows 9839 at the final tier (24 samples): still two sharp outlines. So any move of the figure of more than a few px in 1/240 s draws twice; that is the stage's, not the acting's, and the acting can only move slower.
- MEASURED by eye on `act4-fire-mark.png`, joined tree: 9837 one outline before and after; 9838 one outline with a thin second edge at the top right, before and after alike; 9839 two outlines before and after.

Point 4, the breath on the knees: `act4-knees-breath.png` on the scratch branch, eight crops at the film's size from the joined tree (the dark room), 10277 to 10313, with a line at the tip's height on 10277. MEASURED on the drawn frames (pixels of the white face brighter than 225): the tip's top edge is at y 637 on 10277, 623 on 10287, 611 on 10297, 629 on 10307 and 637 again on 10313, so 26 px higher on the 1920 frame at the top of the breath; the white face covers 5,637 px on 10277 and 6,779 px on 10297, a fifth more.
