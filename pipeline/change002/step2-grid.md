# Steps 1 and 2 on one form grid, one action row (Order F1)

Critic round 27, the web page critic, two major points on step 2 of the live site. Base: origin/agent/trial-p17 at 9ce53f67. Branch agent/b-step2-grid.

## What was done

- The grid. A field of step 2 at rest, its heading, its helper line and the footnote stand at x 128 to 1792, the left edge and the width of step 1's field (`REST` in `src/pages/step2/layout.ts`). The dial, the reels and the crank keep the middle of the bare page (`FX`, `FW`): nothing of a machine was moved.
- A field leaves and comes by 1840 px (`SLIDE.far`, 1560 before), so the wider field is wholly off the page at either end. The time of a slide is as it was.
- The action row. Continue's cap stands at x 1590 to 1792, y 968 to 1040 on both steps (`ACTION` in `src/shell/parts.ts`). That is step 2's place and the place in references/approved/step2-rest.png. Step 1's Continue moved there from y 743 to 815.
- The rule. A rule like the header's (`action-rule`, x 128 to 1792, y 924 to 930) lies on the upper edge of the lowest 150 px of the page, the band kept for Continue and the spoken words. On step 1 it is there while Continue is (not while the keyboard is up).
- The phone field shows the DRAFT words `(000) 000-0000` (`DRAFT` in `src/pages/step2/layout.ts`, not in content/copy.json) in the soft ink and at the place of the date field's placeholder.

## Why that row

`node pipeline/change002/step-grid.mjs` steps the film of both units and tells, for every stage, how far its parts reach and whether they come into either row.

| Row | Step 1 | Step 2 |
| --- | --- | --- |
| y 738 to 820 (step 1's old place) | keyboard deck and slabs (Continue is away then); the shredder's strips reach y 770 while Continue is shown | the dial (y 526 to 826) and its opening (to 884), the STOP buttons and coins (to 854), the crank's grip (to 861), the level bars (to 828) |
| y 963 to 1045 (step 2's place, taken) | keyboard deck and slabs only (Continue is away then) | nothing |

No part of either step comes into Continue's own box (x 1585 to 1797) in either row while Continue is shown. A rule across the page over the upper row would run through every machine of step 2. With the lower row the film of step 2 keeps every pose of the arrow.

## The film

Told by `step-grid.mjs --against` (draw lists, not pixels), against 9ce53f67.

- Step 1: 1115 of 2124 frames differ, 1140 to 1230 and 2240 to 3263 (the rule and Continue). The arrow's pose differs on 133 frames, 3131 to 3263, its way to Continue: the same frames, a longer way.
- Step 2: every frame differs by the rule; 408 of 1494 differ by more, 3264 to 3389, 3731 to 3839, 4128 to 4171 and 4629 to 4757 (a field at rest, its heading and the footnote). The arrow's pose differs on no frame.
- Events: 297 and 135, none added, none lost. One event changed its place, step 1's `button-press` at frame 3215, from (1686, 779) to (1691, 1004). No time was changed.

## The cut list, not taken

The cut list holds the place of each event, so `npm run cut` on this tree changes two numbers of cut/CUTLIST.json (x and y of that `button-press`). cut/CUES.md and cut/SHOTS.md come out byte for byte as they are. The order was that the cut list stays as it is, so the change is kept in `pipeline/change002/step2-grid-cutlist-not-taken.patch` and the two tests of tests/cut-of-build.test.ts are red on this branch until it is taken.

## Tests of other units that are red on this branch

They hold the old place of step 1's Continue, or that a hand which pressed it lies on a bare place of step 2. With one action row that hand lies on step 2's Continue when step 2 comes in, and the cap hops on the seat with the arrow drawn on it, as the shell does for every cap.

- tests/polish-hand.test.ts, 2: `TRAY = { x: 1686, y: 779 }` is the old place of the cap; on turn 2 the arrow on the seat frame lies 5.12 px from the pointer on the screen, where 4 is allowed.
- tests/b-shell-seam.test.ts, 8: step 1 to step 2, both visits, four phases: the arrow is drawn higher than the hand's own on the frames after the seat (1.39 px on the first, 12.40 px at the most on the visit stepped), where 0 is asked.

Read in `src/pages/step2/index.ts` and not tried with a hand: step 2's Continue takes no press before its three fields are done, so a second click after step 1's Continue does nothing to step 2.

## The chevron

The approved pictures references/approved/step2-rest.png and step2-dial.png show a chevron on the Contact number field, so it stays. Its removal is kept, not taken, in `pipeline/change002/step2-phone-chevron-off-not-taken.patch`.

## Left as it was

- Step 1's field stands 12 px lower than step 2's (pocket y 414 and 402), and its heading is smaller and has no helper line above the field. Moving step 2's field down would move every machine and the arrow's ways.
- The two rows of step 4 and its centred Submit.
