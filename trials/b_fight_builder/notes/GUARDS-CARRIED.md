# The four removed test files: what each guarded, and what guards it now

Fight helper, December 1, 10:46 PM MT (05:46Z). Branch agent/c8s-fight, local commit c9a68779 (not pushed). New file: tests/c8s-fight-guards.test.ts, 14 tests (13 run on my branch, 1 runs only where the boss helper's answers are in the tree). "G:" is the test in guards; other files are named.

## c8s-fight-seats (7 guards)

| old guard | now | as strict? |
|---|---|---|
| 1. the copy of the boss's place is the boss's own place, every frame to the fall | NOT CARRIED AS IT WAS. The direction is turned round: the fight is written first, the boss is drawn to the cue sheet's place. Held by G: "in the join: every blow that is not owed lands within 14 px of the boss's boxes as the boss is drawn on that frame" (the body as drawn must be where the fight strikes) | on contact frames only, and only for blows not on its OWED list |
| 2. the lists say the places the poses give | G: "every row of the blows is the rounded place of the fist, the shoe or the ball on its frame, with the direction the poses give"; lists: "the things he strikes aside are the list the poses give..." | yes |
| 3. every seat is where the boss's own body has that point on that frame | NOT CARRIED AS IT WAS: the table of seats is empty; the boss helper now measures its body and mails me the point. Held by the same join test as 1 | yes where it runs (14 px, drawn body); 26 of 32 blows are on its OWED list today |
| 4. every blow lands on its seat or on a box | G: "every blow of a fist, a shoe or a ball is at the planned body: within 26 px of one of the boss's boxes at rest on the cue sheet's place, but for the seven named" and the join test | LOOSER on my branch: 26 px for 14, a plan for a drawing, 7 named. As strict in the join for what is not owed |
| 5. the held contact | G: "a heavy punch or kick is held at the contact: nothing of him moves on the next frame, nor on the one after if its force is 0.75 or more; and the limb came in fast" | yes (0.01 px, whole figure); one named: 10411 trembles under the charge, 0.05 px |
| 6. blasts fly from the palm, hit on landing; flashes on the rows | G: "the blasts fly from his palm to the boss and are marked as hit on the frame they land; every blow has its flash on its frame and none before" | blasts yes; the flash is within 12 px of the row, not on it (it is told behind the limb now: fx tests) |
| 7. after-images in the dash | TURNED ROUND on purpose (after-images are forbidden): G: "no after-image is drawn on any frame of the fight" | stricter |

## c8s-fight-bolt (4 guards) -> the second beam, 63.1

| old guard | now | as strict? |
|---|---|---|
| the boss has the bolt where the slide is posed for | NOT CARRIED: the beam is not built (the boss helper STATED its numbers: line 135 px up, glow down to 93). The test holds the stated number | no; to be tied to the boss's own beam when it exists |
| he runs upright into its way | G: "he runs upright into its way and is down before it burns..." | yes |
| nothing of him above 70 px, glow's edge 25 px over him | G: "while it is over him nothing of him is above 70 px, and the lower edge of its glow is 25 px or more over his highest point" | yes. It FAILED first (78 px, 15 under the glow): mended, 61 px now |
| flat, then rising over four frames, no jump over 25 px | G: "he comes up as its tail passes him, over four frames or more..." | yes |

## c8s-fight-end (5 guards)

| old guard | now | as strict? |
|---|---|---|
| last frame on (567, 742), the fight's mark | lists: "his first frame stands on his start and his last on the finish's mark, (567, 742)..." | yes |
| landed, then still to ARMS: place, each foot | G: "once he has landed his feet do not move, but for two shifts of his weight under 2 px a frame and the drop into the stance of 79.1..."; lists: "he has landed on the mark by 71.1..." | named exceptions: the stance of 79.1 (your ruling Z) and two weight shifts |
| a drawn move, not a glide | G: "he gets to the mark by a drawn move, not a glide..." | stricter (no skid) |
| clears the fallen boss's lines by 40 px, the button's box, no crater | G: "his way clears the fallen boss..." | button and craters yes, against the cue sheet's place of the boss. The 40 px from its legs, blades and hull: NOT CARRIED, the boss is not drawn falling on the track's frames |
| no foot within 40 px of pillar 4's stump | G: "no foot is planted within 40 px of the stump of pillar.4 at (1384, 352) while it is whole, nor within 30 px while it cracks" | yes to 55.4, 30 px from 55.4 to 56.1. It FAILED first (his rear shoe 4 px from the stump's middle at 55.3): mended |

## c8s-fight-leg (2 guards)

| old guard | now | as strict? |
|---|---|---|
| his step is on the hip of the spearing leg as the boss draws it | NOT CARRIED: that move is not in the fight on the track (43.4 is a jump over the spear) | gone with the move |
| the point lands where he was 2 to 4 frames before | G: "on the cue of each strike he escapes he has left the place..." (his half only) | LOOSER: the boss's half cannot be held until its strikes are drawn on the track's frames |

## What the mending moved (for the boss and camera helpers' tables)

- 53.2 to 56.1: he kneels at (1230, 362), stands at (1280, 356); the cue sheet's boss place at 55.3 is (1050, 366) and at 55.4 (1055, 365). Contact 10411 is now (1164, 376, 54), was (1209, 376, 54). Every frame from 56.2 on is where it was.
- 63.1: the slide is flatter (61 px high for 78). No place moved.
