# pin_s03: sequence 3 of the new pinball scene, FIRED (shots 3.1 to 3.3)

The sequence's own files are in `src/scenes/pinball/s03/`: cues.ts, hero.ts, machine.ts, fx.ts, room.ts (the five layers, each a plain function of
the scene's frame n with no memory) and standin-take.ts (a STAND-IN of the take in the shape the pinball builder fixed; straight lines, target
frames; deleted when his take.ts holds sequence 3). No frame is typed in the layers: every frame is an event of the take, read by name through the
one table of names in cues.ts. The checks are `tests/scene-pinball-s03-calls.test.ts`. Nothing in the film reads these files yet: the scene's base
(wip/scene-pinball) was not on GitHub when this was written, so Thursday's film is untouched by them.

Here, under trials:

- `pin_s03-call-sheet-1.txt`: the call sheet (events, poses, table behaviours, effects, sounds) as sent to the pinball director.
- `blocking/dump.test.ts`: writes every frame's calls of the five layers, with the Street's layout, as JSON. Copy it into `tests/` under any name,
  run it with `npx vitest run`, and remove the copy (it is a tool, not a check).
- `blocking/blocking.py`: draws that JSON as a BLOCKING DIAGRAM seen from straight above, 960 by 540, a panel of the calls beside it. It is not the
  film's picture; it shows what is called when. `python3 blocking.py /tmp/s03-calls.json OUTDIR 6` draws every sixth frame.
