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
