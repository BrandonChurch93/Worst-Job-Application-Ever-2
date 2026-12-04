# pin_s03: sequence 3 of the new pinball scene, FIRED (shots 3.1 to 3.3)

A record, pushed so that the work does not lie on one machine only. The scene's base (wip/scene-pinball) and the take were not on GitHub when this was
written, so these files are kept here and not under src/: they move into the sequence's own folder the minute the base exists.

- `pin_s03-call-sheet-1.txt`: the call sheet (events, poses, table behaviours, effects, sounds) as sent to the pinball director.
- `stand-in/take.ts`: a STAND-IN of the take in the shape the pinball builder fixed (frameOf, ballAt, timeAt, rateAt, trackAt, namesOf, namesLike,
  takeLength). The ball goes on straight lines; the frames are the choreography's targets. Not the pinball builder's file.
- `stand-in/s03/cues.ts, hero.ts, machine.ts, fx.ts, room.ts`: the five layers of the sequence as plain functions of the scene's frame n, with no
  memory. No frame is typed in them: every frame is an event of the take, read by name through the one table of names in cues.ts.
- `stand-in/scene-pinball-s03-calls.test.ts`: 17 checks of those calls against the take.

To run them: copy `stand-in/take.ts` to `src/scenes/pinball/take.ts`, `stand-in/s03/` to `src/scenes/pinball/s03-f0750-1004/`, the test to `tests/`.
