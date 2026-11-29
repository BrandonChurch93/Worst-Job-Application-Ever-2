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
