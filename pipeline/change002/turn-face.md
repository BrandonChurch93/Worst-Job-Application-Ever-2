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
