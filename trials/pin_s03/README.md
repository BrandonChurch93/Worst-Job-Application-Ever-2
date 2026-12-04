# pin_s03: sequence 3 of the new pinball scene, FIRED (shots 3.1 to 3.3)

The sequence's own files, on the scene's base (wip/scene-pinball):

- `src/scenes/pinball/s03/table.ts`, `ball.ts`, `hero.ts`, `effects.ts`, `cues.ts`: the cells of the base, each a plain function of the scene's
  frame n with no memory. `lens.ts` in that folder is pin_lens's and is not touched here.
- `src/scenes/pinball/kit/s03-names.ts`: the ONE table of names of this sequence (its own word for an event, and the take's name for it). No frame is
  typed in any cell: every frame is an event of the take read by name, or a named length counted from one.
- `src/scenes/pinball/kit/s03-standin.ts`: a STAND-IN of the ball's path through this sequence AND OF ITS FRAMES past the firehouse's kick (straight
  lines between the events' places AT HIS SPEED, so the sequence ends early: 136 frames where the old targets gave 255; the one slowing of the scene,
  from the Student Loans blow; the right Street flipper's sag and snap), in the shape of the pinball builder's reader. It is deleted, the seam line
  at the foot of `s03-names.ts` changed to `'./path'` and `at` there to the take's own, when his path holds sequence 3.
- `tests/scene-pinball-s03-calls.test.ts`: the checks.

What draws what: the table is the film's own table (src/table/draw.ts) with a stand-in machine that answers "seconds since" from the take; the arrow
is seated by the pose kit (kit/seat.ts; kit/poses-1.ts `pointClick` for act 5; kit/poses-2.ts `knocked` and `ride`); the fire, the scorch trail, the
steam and the lamps' flash go through the effects kit (kit/fx.ts), with the pointer's ring round the turn flipper (flickering from the kick behind the
switch ringBefore, the click's own from the frame his point is on the flipper) and the click's light. The table-lights and table-parts kits read the
take's names and go in (one line each in `table.ts`) on the day the take's frames for span 3 are the stand-in's or the measured ones.

Here, under trials:

- `pin_s03-call-sheet-1.txt`: the call sheet (events, poses, table behaviours, effects, sounds) as first sent to the pinball director. Its names are
  the names of that hour; the table of names in `kit/s03-names.ts` is the one that holds.
- `standin-lens/lens.ts.txt`: the STAND-IN LENS the rough draws were made with (two views: at rest on the firehouse's front through the hold; from
  the kick ONE view through the click, the eye off the turn flipper's pivot end, raised, looking back at the firehouse's door: ruling T34). To draw
  with it, copy it over `src/scenes/pinball/s03/lens.ts` in your own tree and PUT THE BASE'S FILE BACK before any commit.
- `blocking/dump.test.ts`: writes every frame's calls, with the Street's layout, as JSON. Copy it into `tests/` under any name, run it with
  `npx vitest run`, and remove the copy (it is a tool, not a check).
- `blocking/blocking.py`: draws that JSON as a BLOCKING DIAGRAM seen from straight above, 960 by 540, a panel of the calls beside it. It is not the
  film's picture; it shows what is called when. `python3 blocking.py /tmp/s03-calls.json OUTDIR 6` draws every sixth frame.

Drawing the sequence: `node tools/scene-frames.mjs --scene pinball --from 556 --to 691 --step 6 --out DIR` (every sixth frame, 960 by 540) while the
stand-in gives the frames; `--seq s03 --film` draws the take's own span.
