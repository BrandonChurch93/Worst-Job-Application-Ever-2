# The pinball scene on the live site as a video: what exists

Facts only. MEASURED carries its command in `pipeline/change002/video.md`; STATED is read from the code; UNKNOWN is not known. Tree: `agent/b-video2` at `41949a5e` (base `6259284c`).

## What exists and runs

- On the live site step 3 does not draw the pinball run. Between two joins it plays a video of the film's own frames and hands back to the page. STATED: `src/pages/step3/video/` (`plan.ts`, `phase.ts`, `player.ts`, `bridge.ts`, `manifest.json`, `states.json`).
- The tool `node tools/pinball-video.mjs` runs the scene, finds the joins, renders or takes the frames, encodes, cuts the file into pieces and writes the manifest and the states. `--frames <folder>` takes frames that are already drawn and renders nothing.
- `npx vitest run tests/b-video.test.ts`: 21 of 21 pass today, MEASURED 2026-12-04 07:23Z.
- The file in hand is a stand-in (most frames are draft pictures held for 24 frames), 29.72 MB in two pieces, MEASURED. No file of final frames exists.

## What the video path takes from the scene

- The joins come from two events of the scene by name, not from seconds: the join in is 0.04 s before the event `tube-run`, the join out is 0.2 s after the event `peel-up`. STATED (`VIDEO` in `plan.ts`). A scene without an event of each name: the tool and the tests stop with an error, STATED (`joinsOf`).
- The join in lies after the event `ball-seal` and the picture stands still there; the join out lies before the result card rises and before the film walks the arrow. STATED from the tests.
- Every event the scene emits between the joins is written into the manifest and sounded on the live site by the clock of the video. MEASURED on the scene in hand: 243 events over 32.000 s, each sounded, worst 8.2 ms late.
- The camera of the live page at the join in must be the camera of the film at that frame. Today the live page makes the film's push in on the port itself (`PUSH`, 1.5 s). MEASURED: difference under 1e-6; pictures at six window sizes differ by a mean of 3.87 to 7.19 of 255.
- The state of the page and of the arrow at both joins is stored (`states.json`); the page loads it, so what the visitor did before the join does not change the video and the page after the join is the film's end state.
- The video carries no sound track. Sound comes from the relayed events.
- The visitor has no control between the joins (the page reports `control: 'film'`); the skip link can be pressed through the whole video. STATED from the tests.
- If the file is not ready within 1 s, is switched off, or no file can be played, the page plays the table itself. STATED from the tests.

## Limits

- Host, STATED from `config/showcase.json`: 95 MB shipped in all, 20 MB a file, 16 MB first load. The tool cuts pieces of at most 16 MB. MEASURED earlier: the site without the video 15 MB, its sound 7 MB, which leaves about 73 MB for the video.
- Size by length, MEASURED on stand-ins only: 29.72 MB for 32.0 s (7.79 Mbit/s), 32.25 MB for 36.3 s. The size of a file of final, moving frames: UNKNOWN.
- One frame rate and one size: 1920 by 1080, 60 a second, H.264 yuv420p. Other window sizes show the same file scaled.
- All frames of one file must be of one tier: tier final is 7.0 of 255 darker than draft on the paper, MEASURED.
- A change of the scene between the joins, or of an event name or time, changes the hashes: the tests go red until the tool is run again. STATED.
- A change of the film's camera before the join in needs the same move on the live page, or the join in is a visible cut. MEASURED once: mean difference 45 to 50 of 255 before the live page was given the move.

## Cost in draw time

MEASURED on a machine of 4 cores with no graphics card (the browser draws in software):

- 1920 by 1080 a frame: tier draft 19.5 s, tier review 25.5 s, tier final 39 s. 960 by 540 tier draft: 5.0 s.
- The first frame of a run carries the scene from the start of the unit: about 3 s a scene second on top.
- One renderer keeps all four cores busy; four at once gave no frame in 3.5 minutes. So one renderer a machine.
- At 39 s a frame: 1920 frames (32.0 s) take 20.8 hours on one machine, 2176 frames (36.3 s) 23.6 hours. Each second of video between the joins costs 39 minutes at tier final, 19.5 minutes at draft.
- A stand-in (3 final frames at each end, one draft frame in 24 at half size between): 85 frames in 13.3 minutes.
- Encoding 2176 frames that are already drawn: about 2.3 minutes.
- The checks in the browser: pictures of both joins at six sizes about 6.5 minutes, a run at the real clock about 3 minutes.
- On a machine with a graphics card: UNKNOWN.

## Not known

- How the 1.5 s push in feels under a hand: no person has moved a pointer through it.
- Safari and Firefox: not run; only Chromium 159 was run (STATED: both play H.264 High in MP4). A real phone: not run; phone window sizes were run in Chromium only.
