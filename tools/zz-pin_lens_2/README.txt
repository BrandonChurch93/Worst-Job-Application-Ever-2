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
