# The pinball table and the take: notes of the pinball builder

Branch `wip/b_pinball_builder-pinball` (order 680 point 2), cut from `laid-940b6514`; the scene base `wip/scene-pinball` is merged in when the wiring helper has pushed it. The old record stays on `wip/b_pinball_builder`.

## December 4: the take (the ball's whole path, before any picture)

Decisions, each mine unless a ruling is named.

1. THE TAKE IS DATA. `pipeline/change002/pinball-take.mjs` runs once, off line, reads the table's layout and the named numbers in `src/scenes/pinball/take-plan.json`, and writes `src/scenes/pinball/take.json`. `src/scenes/pinball/take.ts` reads it: a plain function of n, no memory. The take is kept as legs in true time (rail, free roll under the slope, carry round the door, hold), so a frame's place and velocity are exact and a blow may fall between two frames; a name's frame is the first frame on which the thing has happened.
2. ONE SLOPE: 8 balls a second each second, the whole take (director, 1:32 AM). 10 of 10 is 36 balls a second (director, 1:34 AM).
3. A KICKER (slingshot, cup) keeps what he brings along its face and adds its push square to the face, as the machine's own unaimed slingshot does (`physics.ts`: velocity plus the face's square times the kick). A dead thing gives back a named share.
4. SEQUENCE 1 AS SEARCHED. Feed tube into the cup in 14 frames; rest on the spring to the launch at 2.5 s; the launch rail at 36, 36 to 32.4 round the arc; out of the lane's mouth onto the left Corporate slingshot's face; its kick, 4 degrees off the face's square, sends him into the revolving door along its turning; the door carries him three whole turns of 12, 10 and 8 frames and three frames more, and lets him go straight down past the carpet's foot; he strikes the left Corporate flipper's tip a glancing blow (75 degrees off its square), the tip is knocked and hangs; through the gap, over the board's edge, through the air onto the cup `office.bumper.2`.
5. NO RIGHT SLINGSHOT IN 1.4. MEASURED on the layout: the door stands level with both slingshots, so he reaches either face square on and its kick throws him up the table; a kick from a face toward a flipper would leave the face 79 degrees off its square or more. A landing on a flipper from the far side goes against the flipper's slope. Only a fall down a lane or down a slingshot's own face lands on a flipper with its slope, and neither can be reached from the door. So the door throws him at the tip. Reported to the director.
6. HE ARRIVES EARLY: officeLand at n 288, not 480 (director, 1:34 AM: the take is the clock).
7. The lane's mouth turns him 28.7 degrees from the rail's last stretch to the slingshot's face. The machine's own exit throws him 57 degrees today (`launch` rail, out [4.55, 3]).
8. Over a board's edge he is in the air under the real fall for a ball of this size (363 balls a second each second).

## The checks

`node pipeline/change002/pinball-law7.mjs <folder> "<title>"` prints the frames that fail the law of the ball (speed falls with no seen cause, rests outside the allowed places, a move faster than his own speed, a cut into a solid thing) and writes the per-frame table, the names and the speed curve.
