# The page turn's face and its landing (ORDER T1)

Branch `agent/b-turn-face`, from `origin/agent/trial-p17` at 9ce53f67. Begun 17:35Z 11-29. Nothing merged into the trial, nothing spent.

## Point 1: the leaving page as one slab

Cause, read in `src/shell/view.ts`: while a page turns, the slab is the window of 1920 by 1080 at the scroll place, and a thing of the list is left out only when it lies wholly outside that window. A thing that lies across the window's edge (the four perk cards across the fold at scroll 0) was drawn whole, so its part past the edge stood out under the slab.

Mend: the slab marks its own outline in the picture's stencil as it is drawn, and what stands on the page is drawn only where the mark is. No shader is changed and nothing is compiled anew. The arrow is not held to the mark.

Decisions:
- Not clipping planes: every material of the page would be compiled with them, the step 4 warm-up compiles its parts before the page has them, and the film's lifted arrow would be cut by a plane set for the whole picture.
- Not leaving the things out: the cards would vanish on the first frame of the turn.
- The cut follows the slab's outline in the picture, not the slab's edge in the room: a raised thing at the far edge ends flat at the outline.
- Files outside a unit of mine: `src/core/accumulator.ts` (the sample targets carry a stencil), `src/core/renderer.ts` (the stencil is cleared with each sample), `src/shell/view.ts`.

Correction to the cause above: at scroll 0 nothing lies across the fold. The pack's visitor stood at scroll 428, where the four perk cards cross the lower edge of the window.

Point 1, MEASURED on the stepped live site (1920 by 1080, software GL), bright pixels outside the slab's outline, before (9ce53f67) to after (dc82aa72):
- Button under the headline at scroll 428, frames 6 to 28 of the turn, every second frame: 1,941 up to 162,268 before, 0 on every frame after.
- Top bar button at scroll 42 (the pill text under the fold, the bar over the top edge): 108 to 1,374 before, 0 after.
- Foot button at scroll 4286: 0 before, 0 after.
- Button under the headline at scroll 0, frames 1 to 29, every frame: 0 before, 0 after.
- The arriving step 1 page near edge on, frames 31 and 32: 401 and 21 before, 1 and 0 after.

Film turn frames with a thing across the window's edge (stage probe, frames from 0): 1110 to 1138 and 11174 to 11191 (careers-page), 4757 to 4774 (pinball arriving: displays, loader, marquee, table-lights), 7248 to 7276 (pinball leaving at scroll 4896: table-frame, table-hardware). STATED: a raised thing at the outline can lose a few pixels on any turn frame.

## Point 2: the landing

Cause, read in `src/stage/turn.ts` and MEASURED: `arriveTurn` held the slab flat for 2 frames after the contact, then sprang back 8 degrees over 4 frames and 2 degrees over 3. A wanted design of an earlier unit, held by tests.

Mend (0a323f65): from the step of the seat the angle is 0. Each turn keeps 60 frames, the seat stays on frame 18 of the way in, no kit number is touched. `TURN.held` and `TURN.knocks` are gone; `TURN.fold` (8 degrees) keeps the rule of the view that used the first knock's size. `TURNS.flat` in `tools/lib/pack-site.mjs` goes from 27 to 18.

Gap between the page's edge and the picture's edge, MEASURED, frames 45 to 57 of the turn onto step 1, px (top; right):
- Before: 71, 44;42, 19;22, 0, 0, 0, 11;14, 17;20, 12;15, 0, 3;4, 3;4, 0.
- After: 71, 44;42, 19;22, then 0;0 on every frame to 65. Left and foot 0 as well.

The answer to the blow, MEASURED after the mend, px off the place of rest from the contact frame on: the heading minus 9.4, 5.8, 3.2, 1.4, 0.3, 0 (the jolt of the view); the step dot minus 9.3, 11.6, 8.7, 4.2, 0.4, then under 1 (jolt and hop). Over in 67 to 83 ms. Decision: no new kick added; JOLT and SHIVER stay as they were.

Film frames that change with point 2 (frames from 0): 1160 to 1162, 1164, 1165; 3284 to 3286, 3288, 3289; 4778 to 4780, 4782, 4783; 7298 to 7300, 7302, 7303; 10457 to 10459, 10461, 10462; 11194 to 11200.

Tests of other units changed because they held the rebound: fix-turn, stage-turn, polish-turn, polish-turn2, pack-whole.

## Checks (18:09Z 11-29)

- `tests/b-turn-face.test.ts` and 11 turn files: 179 passed, EXIT 0.
- `npx tsc --noEmit -p .`: EXIT 0.
- Whole suite: EXIT 1, 26 failed (all in tests/config.test.ts), 2,835 passed, 40 skipped of 2,901.
- `npm run build`: EXIT 0.
- `git merge-tree --write-tree HEAD d67ff77a`: EXIT 0, no conflict by text. Tests on the merged tree not run.

## Not judged

- A real graphics card: every run was software GL.
- The look of the pinball film frames listed above: no film frame was rendered.
- Live turns of steps 2 to 5, and the quotes strip and table scroll places of the careers page: not captured.
- Things seen through glass: that pass has no stencil.

## Film frames looked at (18:17Z 11-29)

Rendered with `npm run seq -- --format hd --tier draft`, before from a worktree at 9ce53f67, after from 0a323f65; px differing by more than 6 levels, MEASURED:
- 4760 (pinball arriving, near edge on): 123. The crown of the step dot stood 3 px over the slab's far edge and is cut level with it.
- 4768: 0. 7256: 0.
- 7268 (pinball leaving): 3,482 at x 886 to 1024, y 0 to 43. The piece of the tube past the slab's top edge is gone; the tube on the slab is whole.
- 7284, 7288, 7292 (boss arriving): 0.
- 10416 and 10422 (boss leaving): 98,938 and 201,122. Before, the arena floor ran past the slab to the picture's edge; after, it ends at the slab's outline. At 10422, 192,431 of the px lie outside the outline and 18 on the slab away from it. The nearest column stands 38 px inside the left edge and is whole.

Correction: the list of film frames that change with point 1 lacked the boss arena's leaving turn, 10406 to 10435 (STATED from the two frames rendered). The probe counted shapes; the arena floor's shape lies inside the window, its mesh does not.

Not made, offered to the Builder: a flag on the maker of the arena floor that gives it the marking hooks of the ground, should the floor be wanted out to the picture's edge.

## Ruling and second follow-up (18:20Z, 18:22Z; answered 18:43Z 11-29)

Ruling: the arena cut stays; the flag offered above is not built. A raised thing that stands wholly inside the slab's footprint may show past the slab's far edge and must not be cut level by the mark.

Built in dbf68a5f:
- `src/shell/view.ts`: only a shape that lies across the edge of the window is held to the mark; what lies wholly inside is free; a mesh that names itself with `userData.endsAtSlab` is held while its page turns. The switch is in `PageView.apply` (`this.turns`) and `made` (`holdInside`): at turn 0 nothing is held and no material of a part tests the mark.
- `src/arena/ground.ts` (the arena unit's file): `root.userData.endsAtSlab = true`, one line, so the floor ends at the slab's outline.
- `tests/b-turn-face.test.ts`: "rule one", "rule two", "acts only while a page turns".

MEASURED, hd draft renders, px differing by more than 6 levels, 9ce53f67 against dbf68a5f:
- Not a turn: 0 on each of 8832, 8850, 9966, 10020, 10125, 10200, 10300, 10380, 10400, 9805, 9724, 9846, 600, 1500, 3215, 5000, 11000.
- 4760: 0. 7268: 0. 11173: 0.
- Arena leaving: 224,404 at 10424; 213,380 at 10428; 182,206 at 10431; 129,258 at 10434; 103,057 at 10435; 200,933 at 10422 (the floor past the slab).
- Against 0a323f65, drawn again: 0 at 10406; 110 at 10412; 309 at 10418; 995 at 10424; 5,005 at 10428; 22,150 at 10431; 65,999 at 10434. Under 0a323f65 one column lost 178 rows at 10434, another 161, a gun group 160.

MEASURED by geometry in node (probe test, not committed), px past the slab's outline, frame from 0: hardware.static 345.7 at 7276; hardware.tube 338.6 at 7276; arena-wisps 236.7, arena unnamed meshes 186.4, arena-pillars 167.0 at 10435; stamp-block 146.3 at 11173; loader.metal 126.6, loader.tube 122.6 at 4757; stamp-grip 117.7 at 11173; arena-wreck 113.1 at 10435; smoke 67.1; look1-gun 38.9; wait-counter 19.3; submit cap 16.2; step caps and numerals 15.9.

Open, not mended: under the Submit socket something is drawn past the slab's lower edge on the last leaving frames of the arena (x 800 to 1129; 35 rows at 10431, 66 at 10434), with a few specks. Which mesh: UNKNOWN.

UNKNOWN: whether render frame numbers run one above the probe's (render 7277 shows the pinball page still leaving); a real graphics card; tiers other than draft; the live site after dbf68a5f; the whole suite on dbf68a5f.

Checks on dbf68a5f: 12 turn test files, 181 passed, EXIT 0; tsc EXIT 0; build EXIT 0; merge-tree against d67ff77a EXIT 0.

## Ruling of 19:02Z (answered 19:21Z 11-29)

Built in 2a16fcb6: what lies flat on the arena's floor names itself with `endsAtSlab`: `rim()` in `src/boss/real/transform.ts` (the open socket, its pit, cracks and chips: the dark ring), the broken ground, chunks, shade and marks in `src/boss/look1/fx.ts`, the chips and the beam's shadows in `src/arena/finish.ts`. Other units' files, 6 lines in all. One test added in `tests/b-turn-face.test.ts`.

MEASURED, hd draft renders, px differing by more than 6 levels:
- dbf68a5f against 2a16fcb6: 5,439 at 10431; 10,662 at 10434.
- Round the ring (x 760 to 1180) against 0a323f65: 5,459 before and 0 after at 10431; 10,746 before and 280 after at 10434 (smoke, a raised thing).
- Outside a turn, 9ce53f67 against 2a16fcb6: 0 on each of 10380, 10400, 9966, 8850.

The white band over the slab on the late leaving frames is the slab's top edge face: the slab's mesh is 160 px thick (node). 9ce53f67 shows the same band (0 px differ in those rows). Not touched.

Frame numbers: renders 7276 and 7277 show the pinball page leaving, 7278 the next page arriving. Render numbers run one above the stage numbers of the lists further up in this file: add one to each frame of those lists and of the geometry table.

UNKNOWN: why the socket, inside the window by its shape, was drawn past the slab's far edge; the node camera for turn frames is not exact, so the px of the geometry table are rough.

A slip at 19:16Z: a render of a stopped job ran about 25 s beside the next one; its frame was rendered again.

Checks on 2a16fcb6: 12 turn test files, 182 passed, EXIT 0; tsc EXIT 0; build EXIT 0.

Whole suite on 2a16fcb6 (19:20Z to 19:31Z): EXIT 1; 26 failed, 2,838 passed, 40 skipped of 2,904; all 26 in tests/config.test.ts, as on 0a323f65.

## ORDER T2, test times (19:32Z to 19:50Z, 29 November)

- Order: say which boss tests come nearest the 20 s limit, why, and mend with less work or a fitting limit. Commit 8e23e8fb.
- MEASURED on 4 cores, alone / inside the whole suite: b-boss-session second test 15.67 s / 15.70 s; the 12 live finish cases of b-boss 9.7 to 12.4 s / 10.9 to 13.9 s; the 12 spots test 10.5 s / 11.6 s.
- Session test: 14.5 s was posing, about 1.75 s for each fresh arena's first pose after the finish beam, paid 8 times.
- Found: the old way back did not go back. `stage.frameAt(t)` of an earlier moment returns a kept frame and `viewNow()` stays at the latest view (view time 41.908 at all 4 moments of the way back).
- Decision: keep the view of each moment as the stage reaches it, one fresh arena per moment, the kept arena posed out and back under those views. 7.88 s alone. The way back now runs under the earlier views, as the title says.
- Decision: the live finish cases draw frames from the event boss-fall on; same seeds and expects. 3.79 to 5.80 s alone.
- Decision: the 12 spots test keeps its work and gets 60000 with a reason comment.
- Checks: tests/b-boss.test.ts BBOSS EXIT 0 (47 of 47, 196 s summed, was 269 s); tests/b-boss-session.test.ts SESSION EXIT 0 (2 of 2); tsc TSC EXIT 0.
- UNKNOWN: which test met the limit on the Builder's 2 cores; seconds on 2 cores; seconds inside the whole suite after the mend.
