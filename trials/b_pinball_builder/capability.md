# The pinball world: what exists today

Facts only, by the pinball builder, 2026-12-04T07:26Z. MEASURED has a command and a number in `pipeline/change002/pinball.md`; STATED is read from the code; UNKNOWN is not known. Code: branch `wip/b_pinball_builder` (94caacb4); the film as last drawn: `laid-940b6514` at bd814772.

## What exists and runs

- The machine as data (`src/table/layout.ts`) and one physics world for it (`src/table/physics.ts`, 240 steps a second, snapshot by `save()`). STATED.
- Three boards of 1920 by 1080 page px, one under the other: Corporate, Office, Street. Above them a marquee, below them an apron with the drain, then a last screen with the outlet port, the result card and its button. The ball is 96 page px across. STATED.
- On the boards: bumpers, slingshots, drop targets, a spinner, two flippers on each board, rails, lift tubes, a revolving door, the HQ doors, a firehouse that takes and kicks the ball, roofs that can be struck, lamps, inserts, displays that show a line. STATED.
- One clear ball with the arrow loose inside it, and up to five steel balls that launch, strike and burst. STATED.
- The built machine in 3D (`src/table/real/`: ball, frame, hardware, play, lights, art, displays, models), about 21,300 lines; the page and its film script (`src/pages/step3/`), about 3,600 lines. MEASURED by `wc -l`.
- Tests: 24 files, 145 pass. MEASURED 07:22Z, `npx vitest run tests/b-pinball tests/polish-ball.test.ts tests/polish-lamps.test.ts`.
- The scene as built: film frames 4758 to 7277, 2520 frames, 42 s at 60 a second, 265 events under 37 names (`src/pages/step3/film-events.json`). STATED.

## What it can do

- A director names a place and a last moment for each beat; the machine aims a bumper, a slingshot or a flip at that place, pulls weakly within 2.2 balls, and tows the ball there at the last moment. So a beat's event falls in its beat whatever the flippers do. STATED.
- The same script and clock serve the film and the live page. STATED.
- Every strike is an event with its thing, its place in balls, its board, hard or soft, and its loot (none, coins, paper). The events file is written by `pipeline/change002/pinball-events.mjs` from a run. STATED.
- Lenses: six fixed views (`low`, `storm`, `save`, `gate`, `side`, `coil`) and shots that follow or ride the ball (`follow`, `ride`, `rail`, `plane`, `street-low`, `street-side`, `table-storm`, `table-save`). A view between two steps is mixed by the share of the step passed. STATED.
- Motion blur by samples of the open shutter: 2 a frame at draft, 8 at review, 24 at final. MEASURED from the config of the join.
- The arrow acts in the glass: thrown flat on a hit, tumbling behind a roll, lying spent, panting, gathering itself and getting up in the opened ball. STATED.
- Film-only switches in `src/film-order.json` (the wiring helper's file): `pinballRest` (view near, lean or above, and its seconds), `vacuumCut`, `pinballSlow`, `pinballTempo`. One word changes each. MEASURED for `pinballRest` on Dec 3.
- A walk of the scene without pictures gives every frame's draw list, events and the arrow's pose (`tools/lib/logic.mjs`). MEASURED Dec 3: 1,081 frames walked in one command.

## Limits

- No room is built round the machine. Past the table's sides the picture is the background colour; on the view `low` at 960 by 540 that is 126 px of black rows in the upper left corner and 75 px in the upper right. MEASURED.
- A fast ball combs. At 36 balls a second it moves 120 px a frame at 1920 wide; at 8 samples the arrow is about 8 stepped copies, at 24 samples one smear. MEASURED.
- The arrow is small in a wide view: 77 px long at 960 wide on the leaning last screen, 199 px in the near view of the ball. MEASURED Dec 3. Seen straight from above with a whole board 1920 px wide, the ball is 96 px and the arrow 0.73 of it, about 70 px; at 960 wide about 35 px. STATED arithmetic from `config`.
- The page's video on the live site joins on the events `tube-run` and `peel-up`; see the video helper's page. STATED by the video helper.
- `film.units` pinball 42 s, `config/`, `content/` and `kit/` are frozen files. STATED.
- A change to the shared script changes the live page unless it sits behind a film-only switch. STATED.

## Cost in draw time

Machine: 4 cores, no graphics card. All MEASURED.

- Draft, 960 by 540, single pictures: 2 in 29 s and 3 in 35 s, the opening of the session included.
- 960 by 540, the long run of Dec 3 at the shared draw's setting (STATED as draft): 400 pictures in 7,873 s, 19.7 s each.
- Review, 960 by 540, in the frenzy: a median of 20.1 s a frame; with 24 samples 59.1 s.
- Review, 1920 by 1080, in the frenzy: a median of 66.2 s a frame (6 frames). Final, 1920 by 1080: 198 s (1 frame).
- The pinball tests 107 s, the type check 3 s.
