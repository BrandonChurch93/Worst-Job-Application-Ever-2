tools/zz-pin_lens_2: SCRATCH, UNREAD (the lead's order 715 of Dec 4, 2026). Nothing here is read by the film, by a test or by a tool of the repo.
Pushed is not joined: nothing here enters the base or a pass before the director's word.

lays/     trial lays of the lens, each a whole file that would replace a file of the scene; its first line names that file and its md5.
          click.scratch.ts is the newest: view 09 with the press's leaving (order 704), the cut on bank.2 behind `bankCut` (ruling T116 d, j; lay W1)
          and the far ball's two lays behind `farBall` (ruling T124: 'side' or 'B'). Both switches are read from src/scenes/pinball/switches.ts
          and are OFF while that file does not name them. The lines they would want there (the wiring helper's file; not laid by this commit):
              export const bankCut = false
              export const farBall = ''     // 'side' or 'B'
probes/   the search and measuring probes as they lay in /tmp on pin_lens_2's machine; their paths are that machine's; built with
          `npx rolldown FILE.ts --file FILE.mjs --format esm --platform node` from a scratch tree.
trials/   the numbers of the searches the lays were taken from (T124_side2 and T124_B2 are the far ball's two lays as drawn in scratch at 10:21 AM MT;
          W1.p the cut's lay in click.scratch.ts; W2 the cut's next trial for ruling T116 j (2), not yet laid in a file).

ADDED 11:20 AM MT, Dec 4 (rulings T124 f, g; T116 j):
lays/click.B2.scratch.ts   the newest whole file: the cut's lay W2 behind `bankCut`, and the far ball's lays behind `farBall`: side, B, B13, B16
          (B lifted on the top wall's frame) and B2. B2 is B up to three frames before the top wall, then its own places: the lens falls back
          and climbs so he shrinks toward the wall and grows after, and it holds east of the drain tube. Its numbers are fixed as written
          (ruling T124 g): shift none without reckoning his point's turn in the picture again.
trials/far_B2_T124f.json   the numbers B2 was taken from (the four places of `late`, six numbers each).
probes/x3.ts   the reckoning B2 was found and measured with (size, place, rods, the lens's turn, his move, his point's turn, the tube);
          x4.ts, x5.ts: his point's turn in space and how it hangs on the lens's eye. These three read the hero's seat and so are run through
          the repo's own build config: vr.sh FILE.ts 'JSON' (vrun.mjs). e1.ts, e2.ts, e3.ts, c1.ts: the easing, slab and cut reckonings.

MENDED: the line above that says 11:20 AM names the hour the note was written; the commit went up at 11:17 AM MT.

ADDED Dec 4, afternoon (rulings T124 i, j, k, l, n):
lays/click.D3.scratch.ts   the newest whole file. Beside B2 (untouched) the far ball has three look-down lays behind `farBall`: D1, D2, D3.
          D1: the lens rises from the leaving's end and looks down on the top wall's frames so that the wall's foot is seen at his rim.
          D2: a failed try, kept for the record (its test of the rails was too thin).
          D3: the lens lower on the wall's frame, the wall's face seen under the highway, the round garage a sliver at the right edge from
          four frames before the wall to seven after it, the last four frames clear of the drain tube's band. Not a step yet.
trials/far_D1_T124j.json, far_D2_T124l.json, far_D3_T124l.json   the numbers the three were taken from (`kn`: the knots, in frames from
          the wall's frame; `p`: six numbers a place). far_D3_terms.txt: the terms of the search D3 came from.
probes/x7.ts   the search and the reckoning for the look-down lays: size, place, the wall's foot against his glass, lines of sight to the
          wall's face (through a grid of the highway, its hoops and trestle, the spiral and the garage, made by mkgrid.ts), the garage's
          share of the width, the drain tube, the lens's travel and turn, his point's turn. show.sh prints its rows; things.ts the bounds
          of the Street's things. c2.ts, c3.ts, c4.ts, w9c.ts: the cut's reckonings for the frame after bank.2.
probes/drawoff.sh, drawoffd1.sh, offpatch.py   draws with one layer of sequence 3's effects called off at a time, to name what a mark is.
          drawd1.sh, strip2.py, strip3.py: the draws and the strips of one lay beside another.

ADDED Dec 4, 1:12 PM MT (the sheet critic's read of 1:05 PM: D3 is a step over D1, a local commit; rulings T127 ii, oo):
D3 stands as the far ball's base in scratch; B2 is untouched. Still open in D3: the lens slows to almost nothing into the click and leaves
          at once on the next frame.
probes/x8.ts   x7.ts with every frame read from the take's own names (the frames typed in x7's terms are shifted by the take's top wall),
          and with the option `thru`: the lay does not end on the click but on the next blow after it, with one place more ON the click,
          a pace kept on the click's frame, no braking on the landing or the click. For the take that comes next.
probes/ee.ts   the lens's travel and his own, frame by frame, about the click. bl.ts: where he is on each quarter frame about the top wall,
          in the Street and in the picture (he touches the wall half a frame before the frame that carries the wall's name).
probes/drawoffd3.sh   drawoffd1.sh for D3. One frame drawn with the fire called off shows that the pale square under him is the fire's.

ADDED Dec 4, 1:43 PM MT (rulings T127 ii 3, T127 oo, T127 ag; the takes: hammer bd211411, joined d3ca77be, second lay 9bb4861a):
lays/click.D4.scratch.ts   the newest whole file; D3 and B2 are in it unchanged. D4 is D3 carried THROUGH the click: the first three places
          are D3's; from the sixth frame after the top wall the lens no longer dies into the click's place but keeps going, with one place
          more ON the click (`thru`), and joins the old view on the next blow after the click. By projection on the hammer take: the lens
          travels 0.20 to 0.80 a frame on every frame from the leaving's end to that blow, 0.22 to 0.28 on the frames into the click, 0.26
          on the click, 0.34 on the next; it closes on him no faster than he flies; the flipper's two ends are in the picture from two
          frames before the landing to two after the click; turn at most 3.44 degrees a frame. Not a step: no read of it yet.
trials/far_D4_T127ii.json, far_D4_terms.txt   D4's numbers (seven places: six as in D3 and the one on the click) and the search's terms.
trials/far_D4_post-lost.json   a lay in which the trestle's post no longer stands beside him on the top wall's frames. What it costs: the
          look down on the wall's frame is 3 degrees flatter, a rail crosses close about him on three frames, and he sits in the bottom
          fifth of the picture on four frames. Not laid; kept for the record.
probes/x8.ts   new terms: `flipw`, `flipM` (the weight and the margin of the flipper's ends), `closew` (the lens closes on him no faster
          than he flies, from the landing to the click), `yw` (the lens's bound up the Street).
probes/ld.ts   asks the lens file on every half frame from the kick to the view's end and counts answers that throw or are not finite;
          0 on all three takes, with the far ball's switch off and on D4. rows.sh: x8's rows in short. strip4.py: strip3.py for D4.

D6 (ruling T127 bl, 4 December, 1:58 PM Mountain Time): lays/click.D6.scratch.ts is the D4 file with one lay more, D6: D4 reckoned
anew on the take that holds the blows' stands (far stretch 14 and 18 frames). Measured by projection on that take: lens turn 3.43
degrees a frame at the most, he 0.203 of the picture's height at the least, the glass widening evenly at 1.7 degrees a frame at
the most. Switch: farBall set to D6 in the scene's switches; off as committed. No picture of it was drawn on this machine.
trials/far_D6_T127bl.json is the reckoned lay, trials/far_D6_terms.txt its terms; probes/rows2.sh prints what the file itself gives.

The kick's stand (rulings T127 bb, T127 bm, T127 bt, 4 December, 2:02 PM Mountain Time): lays/click.D6k.scratch.ts is the D6 file with
the low view's half of the kick's cut. Behind pin_lens's switch for that cut, read from his take.ts through a guarded read, the lens is
thrown with him from the last frame of the kick's stand and not from the kick's own frame, where his step is nothing. With the switch
off, or on a take.ts without it, the file answers as the D6 file does. probes/kc.ts prints, frame by frame about the kick, the view
that holds the frame, his size and place, and how far the lens went and turned. No picture of it was drawn on this machine.

D7 (ruling T127 bw 1, 4 December, 2:12 PM Mountain Time): lays/click.D7.scratch.ts is the D6 file with the kick's stand and one lay
more, D7: D6 with the end of the look round eased about the click and him 0.39 across the picture on it. Measured by projection on
the take with the stands: lens turn 3.49 degrees a frame at the most, he 0.203 of the height at the least, the look round's pace
2.5, 2.0, 1.1, 0.1, -0.9, -1.4 degrees a frame over the six frames about the click. Switch: farBall set to D7; off as committed.
trials/far_D7_T127bw.json is the reckoned lay, trials/far_D7_terms.txt its terms.

The kick's cut clear of the slingshot (ruling T127 ca, 4 December, 2:30 PM Mountain Time): lays/click.D7c.scratch.ts is the D7 file
with one switch more, kickCutClear, off as committed and read only where the kick's cut falls after the kick's stand. On, the low
view starts 0.5 of a ball back, 1.5 nearer and 2.4 higher than its laid way and comes down to that way over 14 frames, the look kept
on his place. Measured by projection on the take named in ruling T130 a: of 53 places on his glass and rim the Street crosses none
on any frame from the cut on (17 and 11 on the first two frames without the switch); lens turn 3.55 degrees a frame at the most on
those frames, travel 0.15 of a ball at the least, he 0.223 of the height at the least. With the switch off the file answers as the
D7 file does on every frame; on, it differs on the 14 frames from the cut only. probes/kc2.ts and kc3.ts count what crosses him and
try starts; probes/dv.ts writes every view out as figures to compare two files; probes/rows3.sh is rows2.sh with the switches' base
and extra lines handed in. Drawn at draft on this machine for the lay before (15 pictures, not sent).

The flipper whole after the click (ruling T130 d 3, 4 December, 2:55 PM Mountain Time): lays/click.D9.scratch.ts is the D7c file with
places a far lay may have between the click and the next blow (`after`), and two lays that use one: D8 (the look held a little longer
on the flipper two frames after the click, the glass 2 degrees wider) and D9 (the same with the look 5 degrees further round). Seen
in draft pictures on this machine on the take of ruling T130 a: with D7 and D8 the right edge cuts the flipper's far end two frames
after the click; with D9 the flipper is whole on the click and two frames after it, its far end near the edge. Measured by
projection for D9: it differs from D7 on the frames 2 before the click to 8 after it only; lens turn 3.43 degrees a frame at the
most; he 0.39 across the picture on the click and 0.29 two frames after; D7 and the clear start answer as before from this file.
The sheet critic took the strip with D9 as a step at 2:59 PM and named one fault before the click: on two film pictures ten and
eight frames before it the table's lamps slide about twice as far across the picture as he moves. Switch: farBall set to D9; off
as committed. probes/fl.ts and fl2.ts print where the flipper's pivot and tip stand in the picture about the click and try a place.

The way past the sign, two lays behind one switch (rulings T130 am, T131 k and T131 l, 4 December, 3:41 PM Mountain Time):
lays/click.sign.scratch.ts is the D9 file with K.sign and the switch signWay, off as committed. Its word `low` (or plain true) lays
the lens before the sign's face, two to four balls over the floor; its word `high` lifts the lens to six balls while he flies to the
top wall, so that it looks down over the highway's wire ramp. Both run from the blow after the click to the frame before the next
shot and are keyed to the take's names only. A second switch, signOneView, would hold the view on to the catch; it stays off, since
the stretch after the slingshot's kick has another owner. Measured by projection on the eighth lay of the take: with the switch off
the file answers as the D9 file on every frame; on, 45 frames differ. Points of 29 on his glass and rim crossed by the ramp's
wires, even frames: low way on 12 frames, worst 15 points, in his flight behind the ramp; high way on 10 frames, worst 10, about
the top wall's blow, and none from six frames before the sign's blow to two after it; without the switch on 9 frames, worst 9,
after the sign. The sign on its stand: low 0.39 to 0.44 of the picture's width and 17 to 18 degrees off its face; high 0.40 to 0.41
wide and 41 to 49 degrees off, seen from above. He is 0.215 of the height at the least; the lens turns 2.63 degrees a frame at
the most. The steel ball is crossed by nothing on its way out and is larger than he on its first four frames. No way found is
clear on every frame: a map of standpoints showed that no low place clears him both behind the ramp and under its low end.
probes/so.ts reckons and tunes the way; wh.ts names what crosses him; trials/sign_low_eighth_lay.json and sign_high_eighth_lay.json
are the tuned places. The fault before the click is not mended: probes/lk2.ts tries the far lay's places in memory and prints the
floor's slide under his landing beside his own step; evening the lens's sinking brings the slide from 115 draft pixels a frame to
100 at best. probes/sheet11.py lays the sheets with labels 16 pixels high; chain11.sh ran the draws one after another.
The sign file's one import from the firehouse's views now names ./views, as the scene's tree has it; the older scratch lays here name
a copy that stood only on the scratch tree. With the press hold off the file's views are the same either way (701 frames compared).

lays/click.cuts.scratch.ts: the sign file with three more trial switches, each off unless the scene's switches name it (rulings T131 cp
and T131 dg): wallCut, a cut on the first film picture after the top wall's blow and its stand to the lens that waits low by the
flipper with the click's look, so that the floor stands and he flies into it; topCut, read only with the high sign way, a low lens
up to the top wall's second blow and a cut after its stand to the high lens; signStill, read only with topCut, the look laid on
the place he stands on at the sign's name from that cut on, held past the blow while the glass opens, then handed over to him.
Every cut's frame is asked of the take; no frame is written in the file. Measured by projection on the eighth lay of the take:
with the three off all 701 views equal the sign file's; on, 70 frames differ, all from the wall cut's frame to the frame before
the kick back. Wall cut: he is 0.151 of the picture's height on the cut's first picture and grows from there; the floor slides 8
draft pixels a frame; the lens turns 0.3 degrees a frame; the flipper is whole from the cut on; he lands on the cut's first picture
about 260 draft pixels from where the picture before had him. Top cut: of 29 places on his glass and rim the ramp's wires cross
2, 5 and 1 on three frames of his pass under the ramp, none on the six frames up to the top wall's second blow, 5 on the frame
before the cut, none on the twelve frames after it, 1 to 7 on eight frames under the ramp's low end. Standing look: the sign is
whole from the cut to fourteen frames after the blow at its name and slides 2 to 9 draft pixels a frame; he is 0.19 of the height on
the cut's first picture and 0.205 at the least after the blow; the lens turns 3.77 degrees a frame at the most before the cut and
3.36 after. probes/tq.ts tries places, keys and the hand over in memory; sc6.ts and dp.py made a table of standpoints and searched
it; cb.ts counts what crosses him on a free way; eq.ts compares his size with the steel ball's; alt.ts reckons two other lenses.

lays/click.land.scratch.ts: the cuts file with a fourth trial switch, kickCutLand, off unless named and read only with kickCutClear:
on the first picture after the kick's cut the look is turned so that he stands nearer the place the view before the cut last
showed him, he keeps that much off his laid place while the lens turns its most, and the look eases back before the right
slingshot's blow, whose frame is as laid. Measured by projection on the eighth lay: with the switch off all 701 views equal the
cuts file's; on, nine frames differ, from the cut's frame on; he stands at 0.60 of the width and 0.55 of the height on the cut's
first picture instead of 0.50 and 0.47; the lens turns 3.94 degrees a frame at the most, where it turned 3.75, and then slows
by 2.5 degrees within one frame, two frames before the blow. Not drawn.
