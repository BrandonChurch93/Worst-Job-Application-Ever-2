# Step 2: the struck arrow is seen (Order H)

Written 2026-11-29T11:56Z on agent/b-step2-arrow-seen, from agent/trial-p17 at c26ed173. Marks: MEASURED, STATED, UNKNOWN.

## The fault and its cause

MEASURED on c26ed173: after the runaway crank strikes the arrow it slid under the TURN IT UP sign and lay there from film frame 4487 to 4580 (lowest seen share 0.2587 at 4534), and on 4476 to 4481 the handle's grip passed over it (lowest 0.1507 at 4479).
Cause, STATED from the code: the struck arrow was put at the height of the bare page and its ground was read at four points near its tip, all left of the sign, so the sign stood over the rest of its body.

## The mend (4043bf6f)

- script.ts: the landing place LAID is on the face of the sign, left of its words (tip at page 901.25, 544.5). The arrow leaves by its old way: the old line from the old lying place to the old halfway point, plus the difference of the two places faded out until 18.4 s. The aimed turn toward the letters is gone; the tremble at "They will regret that." is 0.3 rad at first. No time of the script is changed.
- index.ts: struck flat, the arrow's ground is the highest top under its whole body (a 5 by 5 grid), in the film and on the live site. In the film the blow sends it to LAID in the old 0.45 s with more drag, so it is clear of the grip's next pass, and whips it round to its lying angle in the first 0.09 s.

## Method of the measure

pipeline/change002/arrow-seen.mjs with arrow-seen-lib.mjs: the frame is posed as the film poses it at 1920 by 1080, no shutter. The arrow is drawn alone (its own pixels), then again behind the depth of every other solid thing (its seen pixels). Share = seen / own. Rays from the arrow name what stands in front. The words of the page are drawn alone for the least distance from the arrow's pixels to a letter.
The test's model (tests/b-step2-arrow-seen.test.ts) is the arrow's outline as points and the page's draw list. It holds while the arrow lies; past frame 4600 the machine sinks and the list's heights no longer tell what is drawn (the model says covered by the bars, the pixels and the drawn frames 4606, 4611, 4616 show it whole on top of them), so the test stops at 4600 and the pixel measure answers for 4601 to 4757.

## Numbers, MEASURED

| | before c26ed173 | after 4043bf6f |
|---|---|---|
| lowest share, frames 4380 to 4757 | 0.1507 at 4479 (crank-grip) | 0.8352 at 4454 (crank-grip, the same in both, before the blow) |
| frame 4479 | 0.1507 | 1.0000 |
| frames 4469 to 4757 | 4469 0.77; 4476 to 4481; 4487 to 4580 | every frame at least 0.999 |
| frames of 4380 to 4757 under 0.97 | 102 | 1 (4454) |

- Least distance from the arrow to a letter of the sign, frames 4469 to 4612: 26.9 px at 4537 (the tremble), 37.2 px at rest.
- The tip from frame 4497 to 4570 strays 2.77 px at most.
- Frames under 0.97 outside the crank scene, the same in both trees: 3437 to 3438 (0.83) and 3525 to 3529 (0.81) dial-wheel; 4008 to 4013 (0.29) slot-cabinet; 4029 to 4030 and 4032 to 4038 (0.35) shell; 4454 (0.8352) crank-grip.

## Which film frames change

MEASURED with step2-film-states.mjs: the first step that differs is 4819, so the first changed picture is frame 4469. The place is back within 2.2 px of the old film from 4613 and within 0.01 px from 4641. The crawl's pulse is 0.26 of a cycle off until the arrow heals: squash and turn differ through about 4720, and the arrow's own pixels differ last at 4745. No frame before 4469 changes.
Not taken: matching the pulse would need about 67 px more dragged way or a retreat as in the old film.

## The live site, real mouse, MEASURED with step2-arrow-live.mjs at 960 by 540 and at 1920 by 1080

- The mouse moved at 10 px of the 1920 page a sixtieth along 13 lines across the dial, the reels, the lever, the STOP buttons, the sign, the bars and the crank: share 1.0000 on 12 lines. On the line through the reels and over the lever the least is 0.939: the end of the tail under the lever's knob for four steps, and 0.965 for one step at the cabinet's left edge. Cause UNKNOWN. A wider footing for the standing arrow (every corner of its outline) was tried and measured no change, so it is not in the tree.
- The site's own visitor steps aside when the crank runs away and is not struck. With the mouse left where it turned the crank the arrow is struck below the hub, is knocked about 150 px left and down to about (505, 817) of the 1920 page, and lies there on the bare page wholly seen (share 1.0000 from 4 to 34 sixtieths after the blow). Then it goes back to the mouse, which lies in the handle's sweep, and while the handle still runs the grip passes over it once a turn for one or two sixtieths (shares 0.06 to 0.88). Not mended: to keep it out of the sweep the site would have to hold the visitor's arrow longer than now.
- The test's three bots, three seeds each, by the model: on c26ed173 the struck arrow of the clumsy bot is 0.39 seen; after, every struck bot is at least 0.97 until it is whole again.

## Order I: round the slot cabinet's corner (written 2026-11-29T12:14Z)

MEASURED on 8a81b06c: on film frames 4008 to 4013 the arrow, on its way from the last STOP button to the place right of the lever where it watches the reels, went under the cabinet's lower right corner (lowest seen share 0.294 at 4010, slot-cabinet). Cause, STATED from the code: the script's way was a straight line, which passes about 12 px inside the corner, and the arrow's ground rises at a pace, so it did not climb the cabinet in those few frames.
The mend, script.ts only: the same move in the same time (11.31 to 11.72 s of the script) on a bent way, out along the buttons' row and then up beside the lever (`bend`, `round`). No time of the script is changed.
MEASURED after: every frame 3990 to 4028 is 1.0000. Frames 4029 to 4038 stay as they were (a coin in front of the arrow, ruled to be left): lowest 0.353 at 4036.
Changed frames, MEASURED with step2-film-states.mjs: the first is 3992. The arrow's pose differs by more than 1 from 3996 to 4027, by more than 0.01 until 4038, by more than 0.001 until 4046, and is exactly equal from 4270. The states' hashes differ to 4757 only because the count of events is one higher.
Events, MEASURED: the longer way makes the arrow take one more step. The two steps at frames 4005.0 and 4010.5 come at 4004.5 and 4010.0, and a third comes at 4016.25. Every other event of step 2 has the same name and the same step. A way short enough for two steps passes within about 5 px of the corner and is not clear of it.
The test's model is right from frame 4000 to 4028 (on 8a81b06c it tells 0.57 at frame 4009.5). At 3997, where the arrow steps onto the STOP button, it tells 0.59 in both trees while the pixels tell 0.999, so the test starts at 4000.
