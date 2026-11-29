# Unit video: notes

Branch `agent/b-video`, from `origin/main` at `dc3296b8f518165ed8691d04c0b76aaf1b4750ab`. Owner of this file: the video helper.
Every number below is MEASURED on this machine (4 cores, 7957 MB, no graphics card, the headless browser draws in software, Chromium 159.0.8154.6, ffmpeg 8.0.1) unless it says STATED or UNKNOWN. The command that gave a number stands beside it.

## What is built

- `tools/pinball-video.mjs` (with `tools/lib/pinball-video-scene.mjs`, `-encode.mjs`, `-control.mjs`): runs the scene in node to find the joins, renders the film's own frames between them through `renderFilmFrame`, encodes them, measures the file against the frames, and writes `src/pages/step3/video/`: the pieces `pinball.mp4.N.part`, `manifest.json` (joins, hashes, events, files and their pieces, how it was rendered), `.gitignore` (a stand-in's pieces stay out of git) and `states.json` (the state of the page and of the arrow at both joins).
- `src/pages/step3/video/plan.ts`: the rule of the joins and the named numbers. `phase.ts`: what the page does while the video plays (no clock of its own in a browser, the step clock in node). `bridge.ts`: the one object the page and the player share. `player.ts`: the `<video>` element of the live site.
- `src/pages/step3/index.ts`: small edits (the imports, `prepare`, `control`, the head of `step`, `save` and `load`, `skip`, `gag`) and one helper `rideOut` cut out of `skip`.
- `tests/b-video.test.ts`: 16 tests.
- `pipeline/change002/video-join.mjs` (the joins in the browser), `video-line.mjs` (the preload and the slow line), `video-skip.mjs` (real presses on the skip link), `video-cores.mjs` (the renderer's time for a frame with one and with several renderers), `video-tiers.mjs` and `video-compare.mjs` (the film's frame of the join in at each tier, and two pictures compared), `video-strip.mjs` (pictures in a row for a report).

## Decisions

1. V1, the joins come from the events of the scene, never from seconds. Join in: the last film frame at least 0.04 s before `tube-run` (`VIDEO.inLead`). Join out: the last film frame that is over before the result card begins to rise, 0.2 s after `peel-up` (`VIDEO.outLag`). A film frame gathers light over its whole sixtieth: the frame after that one showed a half transparent card. On `main` today: frame 195 (3.250 s) to frame 2370 (39.500 s), 2176 frames, 36.267 s. The tool refuses to render when the film's script is already walking the arrow at the join out.
2. V2, the join in does not depend on the visitor because the page loads the film's own state there. The manifest carries the state of the page and of the arrow at the join in, saved from the film stage. When the live scene reaches the film second of the join (after `ball-seal`, the arrow shut in the ball in the cup) the page loads that state, so the last live picture is the film's state drawn by the live renderer. What the load changes in the picture is measured (row "load" below): the arrow inside the glass ball turns to the film's heading, 0.08 % of the pixels.
3. V3, the video is faded in and out, 0.2 s each (`VIDEO.fade`), while it stands still on its first and on its last frame over the page's own picture of that same frame. Why: the two pictures are the same state but not the same pixels (the film frame is made of many samples, the live frame of one; numbers below), and a cut between them showed as a flick on the edges and on the text. A fade between two pictures of one state shows no motion and no flick.
4. V4, the join out: 0.3 s before the end of the video (`VIDEO.underlay`) the page loads the film's state of the join out under the video and holds it; when the video's clock reaches its end the video is faded out; when it is gone the page lets its own clock run again and releases the arrow from the film's place with the stage's own eased hand-back (`CursorBody.release`).
5. V5, the manifest is the proof against a stale video. It holds `stage.hash()` of the film at both joins. `tests/b-video.test.ts` runs the film in node and fails when the joins, the hashes, the two states or the events between them are not those of the scene as built. So after the pinball unit's scene lands, the suite is red until `node tools/pinball-video.mjs` has been run again. That is meant.
6. V6, sound (ruled by the Builder): the file is silent. The page relays the film's events between the joins (from the manifest) through `emit`, each when the video's own clock (`video.currentTime`) has passed it, so the site's sound engine plays the scene's cues in time with the picture. It obeys the sound control and its level because it is the same engine; nothing doubles because the file has no track; a silent video may play without a press, and the engine itself was unlocked by the visitor's first press long before step 3. A cue older than 0.25 s when the page looks (`VIDEO.jumpMax`: a seek or a tab that slept) is passed over without sounding. The player pauses the video when the tab is hidden and plays it again when it is shown. `--sound <wav>` is kept in the tool for a file with its own track.
7. V7, control (ruled by the Builder): while the video and its two fades are on the screen the page reports `control: 'film'`. The stage counts those seconds apart (`longestIgnored.film`, `ignoredFilm` in a bot's run). `tools/lib/pinball-video-control.mjs` is the one place that leaves them out of `live.controlTakenMaxSeconds`; `tools/bots.mjs` and `tools/gate.mjs` call it and print the seconds. The way out is the skip link: it stays over the video and takes the visitor to the join out at once.
8. V8, never a dead screen, and never a visit without the table. No video ready at the join: the page holds the picture of the shut ball for at most 1 s (`VIDEO.waitMax`), then plays the table itself exactly as it did before there was a video (flippers, saves, everything). The same at once, with no wait, where no file can be played or with `?video=off`. A video whose clock stands still for 3 s (`VIDEO.stallMax`) is left for the join out. This changed from the first plan (4 s, then the page's short ending): the short ending cut the whole gag for every visitor on a slow line, and the table as it was is the better thing to fall back to. One line of `phase.ts` decides it.
9. V9, so the playable table is not gone from the site: it is what a visitor gets when the video cannot be had. Its code and its tests stay.
10. V10, the page keeps its picture still under the video (it loads the arrow's film state again every step), and while the page reports `'film'` the live loop draws one frame and stops (NEEDS `e941b2ad`), so the live renderer costs nothing while the video plays.
11. V11, in node (bots, tests, `clock=steps`) there is no player: the video phase lasts exactly the video's length on the step clock and relays the same events, so every run stays deterministic and the bots take the visitor's usual path.
12. V12, one file serves every browser: H.264 High in MP4, 4:2:0, 8 bit, BT.709 limited range tagged, `faststart`. Chrome, Edge, Safari and Firefox play it (STATED for the last three; MEASURED in Chromium 159: `canPlayType` says `probably`). A browser that cannot gets the table. `--codec h264,vp9` writes a WebM too and the player picks by `canPlayType`; not used, it would double the published size.
13. V13, the whole file is fetched from the moment the visitor arrives on step 1 (`prepare()` of step 3 runs through `app.loadLater()`, which `src/main.ts` calls once the first page is left; STATED from `src/app.ts` and `src/main.ts`, so the site's first load does not carry it), and handed to the element only when it is all there. So the video can never stall in the middle for the line, and "ready" is one fact: all bytes here, first frame decoded. The price: a line too slow to bring the whole file before the join gets the table.
14. V14, the stand-in. Rendered at tier draft: the first 3 and the last 3 frames at 1920 by 1080 as the real file will be, the frames between at 960 by 540 enlarged, one frame in 24 held (2.5 pictures a second). It serves for the joins, the player, the preload and the sound; it says nothing of the scene, the file size or the bitrate of the real file.
15. V15, the file is shipped in pieces. The host takes 20 MB a file (`config/showcase.json` `host.maxFileMb`) and the stand-in is 32 MB; the real file will be larger. The tool writes the whole file to `out/work/pinball-video/` and cuts it into pieces of at most 16 MB (0.8 of the limit, `PART_SHARE` in the tool) named `pinball.mp4.0.part` onward in `src/pages/step3/video/`; the manifest lists them; the player fetches them together and joins the bytes into one blob. No piece is a video by itself and nothing is encoded twice.
16. V16, the live site ships the stand-in now, marked as one (`render.standIn: true` in the manifest, and here), until the film's final render (the Builder's ruling of 23:43Z). Its pieces are not committed (the same ruling): only the code, the manifest, the states, the tests and these notes are. So the pieces must be made before the site is built for publishing, by the line under "The tool and the stand-in" (about 17 minutes on this machine: 96 small frames 9.6 min, 6 frames at tier final about 4 min, the encoding about 2.5 min), or copied into `src/pages/step3/video/` from where they were made. A build without them is a site that plays the table (V8), not a broken one. The real pieces are committed once, when the film's final frames exist, and the tool then empties the folder's `.gitignore` itself.
17. V17, frames are rendered once. `node tools/pinball-video.mjs --frames <folder> [--first N] [--rate 30] --tier final` renders nothing: it takes the film's own numbered frames (`000000.png` onward, as `tools/lib/film-render.mjs` writes them) and encodes, cuts, measures and writes the manifest from them. By default the join in is looked for at its own frame number (the folder holds the unit from its first frame) or at 0 (the folder holds exactly the span). Frames smaller than 1920 by 1080 are enlarged and frames at a lower rate are held, and the manifest then says `standIn: true`: the film's preview (960 by 540, 30 a second) can stand in, it cannot be the real file without a visual compromise.

## Events

- New, emitted by the page: `video-in` (the join in), `video-out` (the join out).
- Relayed during the video with their film names: every event of the scene between the joins (today 60 events: tube-run, lights-down, power-on, plunger, sling, carpet-roll, spinner, doors-slam, tier-fall, flasher, drop-target, bumper, flipper, inbox-take, ball-drop, firehouse-take, scoop-kick, ramp-roll, spiral, flipper-save, drain, ball-open, flatten, peel-up). Whatever the pinball unit adds is relayed too once the video is rendered from its scene.

## Sounds and words

None asked. No string is typed in code.

## NEEDS

`pipeline/change002/video-NEEDS.patch` (`git diff origin/main HEAD -- src/stage src/main.ts`; since the merge of `origin/main` at `dc4989f8` it applies on that commit, not on `dc3296b8`), applied on this branch as five commits whose subjects start `NEEDS:`. Accepted in principle by the Builder (22:57Z).

- `b38a905c`: `src/stage/types.ts`, `src/stage/stage.ts`, `src/stage/bots.ts`. `PageLogic.control` may be `'film'`; the stage counts such steps under their own key and starts a new count when the kind changes, so the film's seconds never run into the pointer's; `longestIgnored.film` and `BotRun.ignoredFilm`.
- `d29be32d`: `src/main.ts`, one line. A visitor who watches the film is not idle: without it the idle line of the narrator was said 12 s into the video.
- `9180dcb6`: `src/stage/stage.ts`, one line. The stage saves the film count only once a film span was counted, so the saved states of the film are byte for byte what they were (`tests/harness-simcache.test.ts` and `tests/polish-lamps.test.ts` were red without it).
- `db68cd5a`: `src/main.ts`, one line (`backing`). The row of controls stands on its dark capsule while the film plays; without it the skip link was white on the video's light table.
- `e941b2ad`: `src/stage/stage.ts`, one line (`skipOffered`): the skip link is offered on every step whose page reports `control: 'film'`, not only after `live.skipLinkAfterSeconds` (owner, change note 003 update 5: "with the skip link offered throughout"). And `src/main.ts`, one line (`draw`): while the page reports `'film'` the live loop draws one frame after a change and does not go on refining its rest picture (63 more frames, each 0.2 s to seconds on a machine without a graphics card, during which the page could not look at the video's clock).

Lines touched in the two tool files, for the one exception of item 8: `tools/bots.mjs` line 6 (the import) and lines 28 to 31 (`controlTaken(r)`, the printed seconds, the two limits); `tools/gate.mjs` line 17 (the import) and lines 593 to 596 (`pointer`, `flippers`, `film` in the bots check and the end of its note).

## Tests of the live step 3 that the replacement made untrue

Run: whole `npm test` after the page took the video's path, 27 tests red in 11 files. Two files were a fault of mine (the NEEDS line above). The other nine pin the playable table in a live visit; they are true of the path a visitor takes when the video cannot be had (V8), and each now says so in one line after its imports, `bridge.off = true`. Nothing in them was loosened. Note line: item 8 of change note 002.

- `tests/polish-gate.test.ts` (the live view under a gate)
- `tests/polish-port2.test.ts` (the port takes the arrow and lets the ball fall, live)
- `tests/polish-save.test.ts` (the save at the gate on the live site)
- `tests/polish-save2.test.ts` (the arrow and the view at a save, in a live visit)
- `tests/polish-save2-follow.test.ts` (the view while the ball rides an outlane rail)
- `tests/polish-save2-shut.test.ts` (the view while the ball rides an upper outlane rail to a shut gate)
- `tests/polish-slide.test.ts` (a beat's deadline while the visitor's ball is in play)
- `tests/site-backing.test.ts` (the row of controls over the machine)
- `tests/site-pointer-listeners.test.ts` (the flippers of step 3)

The bots: `tools/bots.mjs` and `tools/gate.mjs` as said under NEEDS. In node a bot takes the video's path on the step clock; it presses no flipper there because there is none.

## Measurements

### The tool and the stand-in

- `node tools/pinball-video.mjs --tier draft --middle preview --ends 3 --every 24 --codec h264 --edge final`: the stand-in, made again at 23:18Z on the merged main (`dc4989f8`, the rail of the shell unit is in the frames): the first 3 and the last 3 frames at 1920 by 1080, tier final; of the frames between, one in 24 at 960 by 540, tier draft, enlarged and held. The first making: 96 frames in 9.6 min.
- The file: `out/work/pinball-video/pinball.mp4`, H.264 High, yuv420p, 1920 by 1080, 60 a second, crf 16, `faststart`, no sound track: 32.25 MB, 7.458 Mbit/s, 2176 frames, 36.267 s. `ffprobe`: `color_range=tv`, `color_space=bt709`, `color_transfer=bt709`, `color_primaries=bt709` (the last two said `unknown` until the tags were also set on the frames with `setparams`; the encoder's own options did not write them).
- Shipped as 3 pieces: 16.00, 16.00 and 0.25 MB (`ls -la dist/bundle | grep part`); `cat` of the pieces compared with the file by `cmp`: the same bytes.
- Against its source frames, 30 frames spread through it (`ffmpeg` psnr and ssim, the tool prints them): PSNR mean 43.79 dB, least 37.58 dB; SSIM mean 0.9842, least 0.9021. The least values are on the enlarged middle frames of the stand-in.
- The size and the bitrate of the real file: UNKNOWN until it is rendered. The stand-in holds each picture for 24 frames, which a codec packs far smaller than a moving scene, and its enlarged draft frames carry noise, which packs larger.
- The published site against the kit's limits (`config/showcase.json` `host`: 95 MB shipped in all, 20 MB a file, 16 MB first load; checked by `npm run hostcheck`): `du -sh dist` 15 MB before the video; 47 MB with the stand-in; 54 MB with the site's sound files unpacked beside it (7 MB, not in git). The largest file is now a piece of 16 MB. For the real file 95 less 15 less 7 leaves about 73 MB, about 16 Mbit/s over 36.3 s. First load: the video is not in it (V13).

### The renderer's time for a frame, and four renderers at once

- 960 by 540, tier draft, one renderer, each frame following its neighbour (`node pipeline/change002/video-cores.mjs --slot 0 --of 4 --frames 2`): 5.01 s a frame, 12 frames a minute; the first frame of a run, which carries the scene from its start to that place (frame 467 of the span), 38.1 s.
- 1920 by 1080, tier final (24 samples), each frame following its neighbour: 39 s a frame (the times of the files `000000.png`, `000001.png`, `000002.png` of the stand-in's first three frames: 23:11:33, 23:12:12, 23:12:51). The 2176 frames of the span at that rate: 23.6 hours on this machine. Tier draft 19.5 s, review 25.5 s (`--time draft,review`).
- All four cores busy: one renderer already keeps them busy. `top` while one renderer drew: the browser's graphics process at 373 to 380 % of the 400 % of the four cores (it draws in software, on every core). Four renderers at once (`video-cores.mjs --workers 4`, then four processes `--slot 0..3 --of 4 --frames 5`): the first way stood still with no frame after 4 minutes; the second took the load average to 66, the machine stopped answering commands for 3 minutes and no renderer had finished its 5 frames after 3.5 minutes; both killed. So on this machine the frame time with all four cores busy is the time of one renderer, and more renderers make it slower, not faster. On a machine with a graphics card: UNKNOWN here.

### The pictures of the joins

`node pipeline/change002/video-join.mjs --pictures` (stepped clock, level high, bot keen, seed 1), run again at 23:23Z on the merged main with the stand-in whose first and last 3 frames are tier final, as the real file will be (`out/work/video-join/joins-final-edges-pictures.json`, pictures under `out/work/video-join/<size>/`; the first pass with draft edges: `joins-draft-pictures.json`). Differences per channel out of 255 over the whole picture of the stage: mean R, G, B; the largest; the share of pixels where any channel differs by more than 8. Two live frames of one state differ by about 0.9 at pixel ratio 1 and 0.6 at 2 (the grain), which is the floor of every number here.

| window | canvas buffer | load (visitor's state to film's) | join in: live to video | join out: video to live | first live frame after the hand-back |
|---|---|---|---|---|---|
| 1920x1080 @1 | 1920x1080 | 0.95 / 236 | 5.70, 6.17, 6.40 / 182 / 27.0 % | 5.61, 6.00, 6.21 / 190 / 29.4 % | 0.90 / 63 |
| 1920x1080 @2 | 1920x1080 | 0.64 / 225 | 4.79, 5.36, 5.66 / 132 / 12.7 % | 4.32, 4.84, 5.16 / 106 / 14.3 % | 0.60 / 35 |
| 1280x720 @1 | 1280x720 | 0.95 / 245 | 5.92, 6.41, 6.63 / 184 / 23.1 % | 4.91, 5.39, 5.66 / 116 / 19.7 % | 0.90 / 45 |
| 1280x720 @2 | 1920x1080 | 0.67 / 225 | 4.85, 5.40, 5.70 / 156 / 13.7 % | 4.40, 4.91, 5.22 / 144 / 15.3 % | 0.62 / 35 |
| 390x844 @1 | 390x219 | 0.81 / 190 | 7.73, 8.19, 8.40 / 224 / 31.7 % | 5.62, 6.07, 6.34 / 138 / 22.2 % | 0.78 / 5 |
| 844x390 @1 | 693x390 | 0.81 / 221 | 6.81, 7.25, 7.49 / 201 / 29.4 % | 5.04, 5.51, 5.79 / 126 / 20.5 % | 0.77 / 50 |

- These are larger than with draft edges (join in at 1920x1080 @1 then: 4.73, 4.54, 4.50 / 14.6 %). The cause is not the video and not the browser. The film's own frame of the join in, rendered three times at 1920 by 1080 and compared as PNG (`sharp`, mean of R over the whole frame): tier draft (2 samples) 208.80, tier review (8) 207.39, tier final (24) 201.82; the live picture of the same state (one sample) 206.16. So the film's renderer makes the same frame 7.0 of 255 darker at final than at draft and 5.6 darker than at review, the same in R, G and B, over the flat page nearly evenly (4 to 6.8 darker than the live picture on the paper, 0.5 to 1.2 on the ball and the cup). Why the tiers differ in light: UNKNOWN, it lies in the film's renderer, which is not this unit's. What it means: with the real file at tier final the live picture and the video's first picture differ by about 4.4 of 255 in light over the whole page, at both joins; a cut would show it as a step of light, the fade of 0.2 s shows it as the page dimming a little and, at the join out, lighting up again.
- The video in the browser against the frame it was made from (the browser's picture of the first video frame at 1920x1080 @1 against `000000.png`): mean difference 1.20, 1.02, 1.21; signed +0.55, -0.11, -0.41. The last frame: 2.66, 2.58, 2.62; signed +0.60, -0.05, -0.44. So the file and the browser's colour handling add about half a level of red and take about half a level of blue; no range or matrix fault (that would be 10 and more).
- What else the differences are, read off the difference pictures (`in-diff-x8.png`, `out-diff-x8.png`): the edges of every shape and letter (a live frame is one sample a pixel, a film frame many, and the video is scaled from 1920 at every window but the first). No block of the picture is shifted, stretched or of another size.
- Because the two pictures are not the same pixels the cut is not used: the video is faded in over 0.2 s while it stands on its first frame, and out over 0.2 s while it stands on its last (V3). During a fade nothing moves.
- The load changes the arrow inside the glass ball only (0.08 % of the pixels over 8 at 1920x1080 @1).
- The hand-back: the arrow starts from the film's last place and moves 0.4 px in its first step and 35.9 px in its first 17 steps (`back.arrow` in the JSON), at every size; no jump.
- No page error at any size (`problems` empty).

### Phone sizes

The site shows its touch page (`touchOnly()` in `src/ui/device.ts`, then `mountTouchMessage` in `src/main.ts`) on a device with touch and neither hover nor a fine pointer, whatever its window: a phone never reaches step 3 and never fetches the video. So "phone sizes" here are desktop windows of 390 by 844 and 844 by 390: the stage is letterboxed to 390 by 219 and 693 by 390 and the video lies on it to the pixel. The numbers are in the table.

### The joins at the real clock

`node pipeline/change002/video-join.mjs --only 1280x720@1 --quality low --hide 12` (one visit at the real clock, bot keen; `out/work/video-join-time/joins.json`), run again at 23:21Z on the merged main with the cue lead and with the live loop's refining stopped under the video. On this machine the browser draws the stage in software: one live frame of the pinball page takes 0.7 to 1.5 s here, and the page's loop and the video's fades run on the same thread. So every time below that depends on a live frame is the time of this machine. What a machine with a graphics card gives: UNKNOWN, it cannot be measured here.

- Join in: play asked to the start of the fade 1445 ms, which is 2 frames of the page (the 2 live frames the player lets pass, as built). The fade 1467 ms, one frame of the page (200 ms by the clock: on a machine at 60 a second it is 12 steps; here it was one step, a cut). From play asked to the first moving frame of the video (frame 2, media time 0.033 s): 150 ms, 9 display frames, during which the video stands on its first frame. That hold is the browser's start of play; it falls on the picture of the shut ball in the cup, 0.04 s before `tube-run`, where the scene itself stands. How long it is on a visitor's machine: UNKNOWN.
- The video itself: 2184 frames decoded, 47 dropped (`getVideoPlaybackQuality`), gap between presented frames median 16.7 ms, 99th percentile 33.4 ms. The largest gap, 2033 ms, is the 2 s the test hid the tab; the video's clock stood at 12.077 s from hidden to shown.
- Join out: last video frame to the start of the fade 1897 ms (one live frame: the page draws the film's last state under the video 0.3 s before its end, and on this machine that frame takes longer than 0.3 s; it was 3583 ms before the refining was stopped); the fade 1386 ms (one frame of the page); from the end of the fade to the page's clock running again 10.3 ms, 0.62 display frames.
- Under the video the canvas draws one frame after the state is loaded and then stops (NEEDS `e941b2ad`).
- A black or white flash: `Page.startScreencast` took every frame the browser composed through both joins. Join in: 55 pictures within 4 s of it; mean light (0 to 255) of the pictures on either side of the join 203.52, 203.63, 203.44, the step between neighbours (mean difference per channel) 0.72 and 0.20. Join out: 24 pictures, light 204.06 to 204.12, largest step between neighbours 0.52. All 132 pictures of the run: light 76.15 (the scene's own lights down) to 204.12; none black, none white. The video element is transparent until its first frame is decoded, has no poster and no background, and is only made visible after a frame callback said the first frame is there (`ready`).
- The first frame not decoded when play is asked: ruled out by `ready()`, which is false until the whole file is here, a frame was presented and `readyState >= 3`; play is asked only after the fade in, on a video that already shows its first frame.
- Colour range and matrix: the file is BT.709, limited range, and all four tags say so (`ffprobe`, above); the measured mean difference of the pictures leaves no room for a range fault (a range fault alone is about 16 of 255 in the darks).
- Scaling: the element is laid on the canvas's own box, read from `getBoundingClientRect` at the join and on every resize; `object-fit: fill`.

### The real clock a second time, after the change of the cue rule

`node pipeline/change002/video-join.mjs --only 1280x720@1 --quality low --hide 12 --out out/work/video-join-time2`, 23:54Z to 23:57Z, `out/work/video-join-time2/joins.json`.

- Cues: 60 of 60 sounded (59 before the change). Late by, mean of the absolute values / worst: first third 5.22 / 8.00 ms, middle third 5.46 / 8.53 ms, last third 13.64 / 195.83 ms, all 8.11 / 195.83 ms, the 50 after the tab was hidden and shown 8.71 / 195.83 ms. The mean is under one display frame (16.7 ms). The worst is not under 50 ms: one cue of the last third came 195.83 ms late; the other 19 of that third have a mean of 4.05 ms (a sum: 13.64 x 20 less 195.83, over 19). Which cue was not read from the trace. STATED, not proved: it is `peel-up`, the cue the first run passed over, which falls in the last 0.3 s of the video where the page draws its own picture under the video, and one such picture holds the page for 0.7 to 1.5 s on this machine. On a machine that draws a live picture in a few ms: UNKNOWN.
- Times: asked to fade 2966 ms (2 live pictures), fade in 1500 ms, play asked to first moving frame 149.9 ms (8.99 display frames), 2184 decoded, 45 dropped, gap median 16.7 ms, p99 33.4 ms, largest 2016.6 ms; last frame to fade 1683 ms, fade out 1600 ms, faded to left 16.7 ms (1 display frame).
- The screen at the join in (pictures of the screencast in a row, light as the mean of the picture): 203.51, 203.51, 203.63 live, then 201.51, 201.51 the video's first frame: a step of 2.15 of 255 darker, the largest in that row. That is the light of tier final against the live picture (above), spread over the 0.2 s of the fade on a machine that draws the fade; here the fade is one picture.
- The screen at the join out: the screencast gave no picture at or after the start of the fade out, so the row holds none; in the 4 s before it the light went from 197.21 to 204.12, largest step 7.22, and where in those 4 s was not read. The first run had 204.06 to 204.12 over 24 pictures. Why the two runs differ: UNKNOWN.

### Sound

Same run. The offset between a cue's moment in the film and the video's clock when the page sounded it, as mean of the absolute offsets and worst: first third of the video 3.82 ms, 7.53 ms (19 cues); middle third 5.02 ms, 7.90 ms (20); last third 4.87 ms, 9.63 ms (20); the 46 cues after the tab was hidden for 2 s and shown again 4.76 ms, 9.63 ms. The Builder's limits: under 16.7 ms on average, under 50 ms at worst. With the mean signed offset -1.21 ms: the cue lead of 1/120 s puts them about even round their frames.

59 of 60 cues sounded in that run; `tube-run` and the first knocks among them (before the refining was stopped: 50 of 60, 10 passed over at the start, worst 120 ms). The one passed over was the last, `peel-up`, 0.196 s before the end: the page drew its frame under the video then (1.9 s here), looked again after the end, and the rule passed the cue over because the clock had moved more than 0.25 s. Changed since (`phase.ts`, tested): a cue is passed over only when the cue itself is older than 0.25 s (`VIDEO.jumpMax`), so a page that looks late still sounds what just happened, and a tab that slept still does not sound what it slept through. Not measured again in the browser after that change: UNKNOWN until the next run; pinned in node by `tests/b-video.test.ts`.

How the rule against sound before a press is met: the video has no sound track and is `muted`, so a browser plays it without a press; the cues come out of the site's own engine, which the visitor's first press unlocked on step 1 or 2.

### The skip link

`node pipeline/change002/video-skip.mjs --at 2,18,34` (1280x720, a visit driven by the mouse, real presses of the mouse on the link; `out/work/video-skip/skip.json`, `before-*.png`, `after-*.png`), at 23:34Z. The link stood on the screen from the video's first second (NEEDS `e941b2ad`).

| press at video second | video stopped after the press | fade over after the press | video gone, the page's clock running, after the press |
|---|---|---|---|
| 2.39 | 95.0 ms | 1576 ms | 1583 ms |
| 18.43 | 21.1 ms | 1211 ms | 1222 ms |
| 34.48 | 25.1 ms | 1330 ms | 1347 ms |

Each time the page then stood on the result card of step 3 (the pictures). The time from the stop to the end of the fade is one live frame of this machine; by the clock it is 0.2 s. The row of controls stands on its dark capsule over the video (NEEDS `db68cd5a`).

A correction to the first report: the presses reported then (28.42 s, 31.43 s, 34.51 s; "press to gone" 10994, 10080, 5116 ms) were not taken by the stage. That run was driven by the bot keen (`bot=keen` in the address), and with a bot as the driver a press on the link is not the stage's input; the video ran to its own end each time and the times were the rest of the video. The pictures before and after were true, the conclusion was not. The script now drives the visit by the mouse and says so at its head. In node the skip is pinned by `tests/b-video.test.ts` through the stage's own input.

### Not ready

`node pipeline/change002/video-line.mjs --step 3 --rates 0.5` (the line held to 0.5 Mbit/s down): the file is not here at the join; the page plays the table itself (`out/work/video-line-slow/gave-up-0.5.png`, and 20 s later `gave-up-0.5-later.png` with the ball on its way down the feed tube). The hold before it is at most 1 s (`VIDEO.waitMax`, pinned by a test).

### No wait

- The fetch begins when the visitor arrives on step 1 (V13) and all pieces are asked for together. In every run of `video-join.mjs` and `video-skip.mjs` (visits begun on step 3, so with no steps before it, on the unheld line of this machine, the pieces served from the same machine) the video was there and played at the join.
- The time a visitor has: the seconds of steps 1 and 2. `npm run bots` at 23:44Z (all clear, keen reached 37 of 37 gags on every seed), steps 1 and 2 together: keen 23.6 + 15.3 = 38.9 s; clumsy 57.1 to 59.1 s; random 20.8 + 21.2 = 42.0 s; skipper 20.8 + 20.8 = 41.6 s. The stand-in is 33 811 412 bytes: to be whole in 38.9 s it needs 6.95 Mbit/s, in 57.1 s 4.74 Mbit/s (a sum, not a run). A slower line, or a visitor quicker than keen, gets the table (V8). For the real file the same sum is done again with its size: at 73 MB, 15.7 Mbit/s for keen.
- The same run, step 3: keen 40.7 s and clumsy 41.2 to 41.3 s of which 36.27 s are the video (`pre-rendered film: 36.27 s, left out of the limit of 8 s by item 8 of change note 002`); random 5.0 to 5.1 s and skipper 7.5 s, who press the skip link as the video begins (film 0.01 s). Pointer ignored outside the video: 4.24 s (keen, clumsy), 2.48 s (random, skipper); the limit is 8 s.
- "Slow" tested: 0.5 Mbit/s down, 150 ms latency (`Network.emulateNetworkConditions`), from step 3: not ready, and the visitor sees the shut ball for at most 1 s and then plays the table (above). Never a dead screen: the hold is bounded by `VIDEO.waitMax` and pinned by a test.
- A whole visit from the careers page on a held line: not measured (one such run takes over 6 minutes here and was stopped unfinished at 22:50Z). UNKNOWN.

## The real render, for whoever does it

1. The pinball unit's scene lands on main; `npx vitest run tests/b-video.test.ts` goes red (the manifest's joins, hashes and events are those of the old scene). That is the guard.
2. The unit's frames are rendered once at 1920 by 1080, 60 a second, tier final, by the film's own renderer. Then `node tools/pinball-video.mjs --frames <that folder> --tier final` (or, with no frames yet, `node tools/pinball-video.mjs --tier final`, which renders the span itself: 39 s a frame on this machine).
3. The tool prints the size and the measure against the frames, writes the pieces, the manifest and the states, and empties `src/pages/step3/video/.gitignore`. Commit the pieces. Check the size against 73 MB (above).
4. Run `node pipeline/change002/video-join.mjs --pictures`, then `--only 1280x720@1 --quality low --hide 12`, then `video-skip.mjs`, and read the join pictures at 1920x1080 @1: cut (`VIDEO.fade: 0`) only if no group of pixels can be seen to jump (the Builder's ruling); with the tiers differing in light as measured above, the fade stays.

## What bears on splitting the film's final render

- Seconds a picture at 1920 by 1080 on this machine (4 cores, no graphics card, the browser draws in software), each picture following its neighbour: tier draft 19.53 s, tier review 25.45 s (`node tools/pinball-video.mjs --time draft,review`), tier final 39 s (the three first frames of the stand-in, above). At 960 by 540, tier draft: 5.01 s.
- The 2176 pictures of the pinball stretch at 39 s: 23.6 hours on one such machine. On N such machines 23.6 / N hours: 4 machines 5.9 h, 8 machines 2.95 h, 12 machines 1.97 h, 24 machines 0.98 h (sums from the measured 39 s).
- What a piece costs to begin: its first picture carries the scene from the start of the unit to that place. Measured at frame 467 of the span (film second 11.0 of the unit): 38.1 s for the first picture against 5.01 s for the next, so about 33 s for 11 scene seconds, 3 s a scene second. The last piece of the unit (second 39.5) would begin about 2 minutes late. Small against hours, but it sets a floor: pieces of fewer than a few hundred pictures waste their time on the start.
- One machine holds one renderer: one renderer keeps all four cores at 373 to 380 %; four at once gave no picture in 3.5 minutes (above). So more machines, not more renderers a machine.
- Whether pieces made apart join without a seam. MEASURED on this machine only: `npm run determinism` at 23:44Z, `pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders`, with `still-pinball` and `film-pinball` among them: a picture reached by a fresh load is the same, pixel for pixel, as the same picture reached in another order. STATED from the code: the film's own plan joins chunks made on other machines (`sameBuild` in `tools/lib/film-plan.mjs` compares the records of two chunks and leaves the machine out by its default). And at tier final, 23:53Z: frame 2 of the span drawn as the first picture of a fresh session (`node pipeline/change002/video-seam.mjs 2 final /tmp/seam-2-final.png`, 54.0 s) against the same frame of the stand-in, which was drawn after its two neighbours in another session 40 minutes earlier: 0 of 6 220 800 values differ. So on one machine a piece that begins anywhere gives the picture the unbroken render gives. Across two different machines: UNKNOWN, no second machine was to be had here. The check to run before the split is trusted: the same three pictures at tier final on two of the machines, compared with `node pipeline/change002/video-compare.mjs a.png b.png`.
- How many machines one folder of frames can take: the frames are separate numbered files (`000000.png` onward), no file is written by two machines, so the number is not limited by the folder; the tool's `--frames` names the files that are missing and refuses, so a piece that did not arrive is seen before anything is encoded.
- The step that cuts the stretch out of the final frames: `node tools/pinball-video.mjs --frames <folder> --tier final` when the folder holds the pinball unit from its first frame, `--whole film` when it holds the whole film from its first frame, `--first N` for anything else. `--out <folder>` writes the pieces somewhere else than the site (a proof run).
- That step proved on the stand-in's frames, 23:50Z to 23:52Z: a folder of 2186 files numbered as a whole film would be (`004210.png` to `006395.png`: the unit begins at film frame 4020, the join in is its frame 195, five files too many at each end), then `node tools/pinball-video.mjs --frames /tmp/filmframes --whole film --tier draft --out out/work/pinball-video/proof`. It printed `took 2176 pictures from 2176 files of /tmp/filmframes, 004215.png to 006390.png, 1920 by 1080`, rendered nothing, and its three pieces, its whole file and its `states.json` compared with the stand-in's by `cmp`: the same bytes, each. Its manifest differs only in the record of how the frames were made (`given`, `first`, `files`). PSNR and SSIM printed the same (43.79 / 37.58 dB, 0.9842 / 0.9021). The encoding of 2176 frames took about 2.3 minutes.
- The tier changes the light of the picture (above: final 7.0 of 255 darker than draft on the paper). Pieces of one render must all be of one tier, or the seam is seen.

## Not done, and UNKNOWN

- The real file: waits for the pinball unit's scene (Decision D6). Its size, bitrate and its measure against its frames: UNKNOWN.
- Every time at the real clock on a machine with a graphics card (the 2 live frames before the fade, the fades, the start of play, the join out): UNKNOWN. This machine draws a live frame of the pinball page in 0.7 to 1.5 s.
- Safari and Firefox: not run here. STATED: both play H.264 High in MP4 from a blob. Their colour handling of the file against the canvas: UNKNOWN.
- Why the film's renderer gives a darker frame at tier final than at draft (7.0 of 255 on the join in frame): UNKNOWN, outside this unit; told to the Builder.
- The limit of 50 ms at worst for a cue is not kept by one cue on this machine (the second run of the real clock, below). Not mended.
- `npm run hostcheck` with the pieces in place: not run (it builds a clean copy, on which the stand-in's pieces are not present).

## The checks at the end

On the branch with `origin/main` `77785c55` merged in (merge `802760cc`), one after the other, 23:58Z to 00:08Z on 2026-11-28:

- `npm run determinism`: `pass, 12 pictures at hd, tier draft, identical across two fresh loads and two orders`.
- `npm run bots`: `bots: all clear`, keen reached every one of the 37 gags on every seed.
- `npm test`: 179 files passed and 13 skipped of 192; 2211 tests passed and 17 skipped of 2228. No test was set to skip by this unit.
- `npx vitest run tests/b-video.test.ts`: 16 of 16. `npx tsc --noEmit -p .`: exit 0.

## The stand-in made again on the scene of merge 55 (2026-11-28, 01:37Z to 02:10Z)

Branch `agent/b-video2` from `origin/agent/merge55` at `6259284c`. Every number above this section is of the scene before it and of the stand-in before it; the numbers here are of the scene as it now is.

### The tool

- `node tools/pinball-video.mjs --tier draft --middle preview --ends 3 --every 24 --codec h264 --edge final`, EXIT 0. The tool was not changed: it found the joins of the new scene by its events. MEASURED (its print): join in frame 450 (7.500 s, hash `2acd56e0`), join out frame 2369 (39.483 s, hash `b444f09a`), 1920 frames, 32.000 s, 243 events between the joins (60 before). It rendered 85 frames in 13.3 min: 6 at 1920 by 1080, tier final (the first 3 and the last 3), 79 at 960 by 540, tier draft, enlarged and each held for 24 frames.
- The file, MEASURED: 29.72 MB (31 161 633 bytes), 7.79 Mbit/s, H.264 yuv420p; against its frames on 30 frames PSNR mean 43.65 dB, least 39.48 dB; SSIM mean 0.9859, least 0.9396. It stays a stand-in: `render.standIn: true` in the manifest.
- Two pieces now (three before), not committed: `pinball.mp4.0.part` 16 777 216 bytes, sha256 `3c72fdfa3d7737afdb22e32ac268d9edf84723747678becd9853c786e5ac5316`; `pinball.mp4.1.part` 14 384 417 bytes, sha256 `2be1c8cf6942499b0f1a93bc65dc9c4e5704038a2ee8c38108d4087ee2420784`.
- `npx vitest run tests/b-video.test.ts`: 16 of 16, EXIT 0 (01:53Z). No test was changed.

### The joins: the join in is no longer the same picture twice

`npm run build` EXIT 0, then `node pipeline/change002/video-join.mjs --pictures`, EXIT 0, `out/work/video-join/joins-merge55-pictures.json`. MEASURED, mean difference R, G, B of 255 / largest / share of the pixels that differ by more than 8:

| size | join in: live frame against the video's first frame | join out: the video's last frame against the live frame |
|---|---|---|
| 1920x1080 @1 | 50.03, 49.11, 47.52 / 242 / 76.1 % | 5.20, 5.64, 5.90 / 192 / 25.7 % |
| 1920x1080 @2 | 48.32, 47.42, 45.85 / 237 / 71.4 % | 4.20, 4.76, 5.12 / 104 / 10.7 % |
| 1280x720 @1 | 48.74, 47.84, 46.25 / 238 / 72.1 % | 4.86, 5.36, 5.66 / 117 / 18.0 % |
| 1280x720 @2 | 48.44, 47.54, 45.97 / 240 / 71.7 % | 4.26, 4.81, 5.16 / 145 / 11.7 % |
| 390x844 | 47.88, 46.97, 45.35 / 231 / 71.7 % | 5.69, 6.14, 6.42 / 136 / 23.5 % |
| 844x390 | 48.21, 47.29, 45.68 / 234 / 71.1 % | 5.11, 5.58, 5.86 / 126 / 21.9 % |

- The join out is as it was (5.61, 6.00, 6.21 / 190 / 29.4 % at 1920x1080 @1 before): the same picture, the veil of the tier's light and edges. The first live frame after the hand-back differs from the one before by 0.60 to 0.90.
- The join in was 5.70, 6.17, 6.40 / 182 / 27.0 % at 1920x1080 @1 and is now 50.03, 49.11, 47.52 / 242 / 76.1 %. Looked at (`in-live.png`, `in-video.png`): the live frame is the page as the visitor has it, with the headline, the text of the step and the port small at the right; the video's first frame is close on the port, which fills the picture. The state is the same (the arrow sealed in the ball in the cup, the test `shows the same picture at the join in whatever the visitor did` passes, it compares the list of what is drawn); the camera is not.
- The cause, STATED from the code: the new scene gave the film a push in on the port while it pulls (`PUSH` and the entry `[T.arrive, 'port', PUSH.seconds]` in the list `FILM` of `src/pages/step3/index.ts`), which is over before the join in. The live page does not make that move: its view is `follow()`, the page's own. Before this scene the film's camera at the join in was the page's own view too.
- What a visitor gets now: at the join the page fades in 0.2 s from the whole page to the close picture of the port. No dead screen, no black, but a cut that can be seen, not a seamless join.
- Not mended in this timebox. The mend that keeps the film's frames: the live page makes the film's push in itself while it pulls (its view eased from `follow()` to the pose `port` over `PUSH.seconds` from the moment the pull begins, and eased back if the video is given up and the table is played), so that the last live picture is the film's picture again. That is an edit of the live view in `src/pages/step3/index.ts` (the line `view:` of the page), with a test of the pose at the join and the join pictures taken again. The other way, a join in before the push in, would put the film's arrow in place of the visitor's during the pull and was ruled out (join in after the seal).

### The real clock

`node pipeline/change002/video-join.mjs --only 1280x720@1 --quality low --hide 12 --out out/work/video-join-time3`, EXIT 0, 02:00Z to 02:03Z, `out/work/video-join-time3/joins.json`. All MEASURED on this machine (no graphics card; a live picture of this page takes 0.7 to 1.5 s here).

- Cues: 243 of 243 sounded. Late by, mean of the absolute values / worst: first third 4.56 / 8.10 ms, middle third 4.49 / 7.93 ms, last third 7.69 / 200 ms, all 5.58 / 200 ms, the 201 after the tab was hidden and shown 5.85 / 200 ms. The mean is under one display frame; the worst is not under 50 ms, by one cue of the last third, as before (above); which cue: not read.
- Times: asked to fade 3047 ms (2 live pictures), fade in 1483 ms, play asked to first moving frame 183.3 ms (11 display frames), 1928 decoded, 46 dropped, gap median 16.7 ms, p99 33.4 ms, largest 2033 ms; last frame to fade 2068 ms, fade out 1281 ms, faded to left 15.2 ms (0.91 display frames).
- The pictures of this run: join in 48.86, 47.97, 46.38; join out 4.83, 5.40, 5.74 (mean R, G, B).
- The screen at the join out, pictures of the screencast in a row: light 204.08, 204.09, 204.09, 203.99, largest step 0.52 over 20 pictures. At the join in: within 4 s of it the largest step between two pictures is 56.72 of 255 (53 pictures, light 165.59 to 203.62); the row at the join reads 203.47, 203.41, 203.62, 201.50, 201.50.

### Sheets

`node pipeline/change002/video-sheet.mjs joins <out.jpg> "out/work/video-join/1920x1080@1" 1425,337 104,289` (a row a join: live frame, video frame, difference times 8, cut at full size, 396 by 300 each) and `node pipeline/change002/video-sheet.mjs twelve <out.jpg> out/work/pinball-video/pinball.mp4` (frames 0, 174, 349, 523, 698, 872, 1047, 1221, 1396, 1570, 1745, 1919).


## The mend of the join in (ruling of 02:11Z)

Times by `date -u`, 02:12Z to 02:45Z. Branch `agent/b-video2`, on top of `1df91334`.

### What was changed

- `src/pages/step3/index.ts`, the live view only. `view()` in live mode now returns the film's own pose at the frame of the join while the video plays (`filmPose(sceneOf(videoFrom))`), a mix of `follow` and `port` eased by `smooth` over `PUSH.seconds` while the push is on (`mixPose(named('follow'), named('port'), smooth(push / PUSH.seconds))`), and what it returned before in every other case. The film mode returns what it returned before, by the first line of the function. In `step()` the push counts up while the page pulls or is sealed and the video is wanted, and the video is asked for only when the push is whole.
- `src/pages/step3/video/phase.ts`: the state of the video carries `push` (seconds of push in, 0 to `PUSH.seconds`); `videoPush` counts it up while the page pulls before the video, sets it to 0 while the video plays (the film's pose is used then), and counts it down in every other case, which is the ease back when the video is given up, switched off late, or the visitor has skipped; `videoWanted` is false where the video is switched off, so that page keeps its own view through the pull.
- The same numbers as the film: `PUSH` is the film's constant, the pose `port` is the film's pose, the ease is `smooth` over 1.5 s as the entry `[T.arrive, 'port', PUSH.seconds]` of the film's list. Nothing was copied: one constant, one pose.
- Not touched: config, `content/copy.json`, plannedSeconds, settled lines, the film's camera list, the manifest, the states, the pieces.

### The film path is untouched

- MEASURED: `node tools/pinball-video.mjs --out /tmp/toolprint ...` prints `scene: join in at frame 450 (7.500 s, hash 2acd56e0), join out at frame 2369 (39.483 s, hash b444f09a), 1920 frames, 32.000 s` (stopped after the print; nothing rendered).
- MEASURED: the test `carries the state and the hash of the film at both joins, and its events between them` passes against the manifest and the states of `1df91334`; `git status` shows neither file changed.
- MEASURED: the join out numbers below are the numbers of before the mend to the last digit printed.

### The test of the camera (`tests/b-video.test.ts`, 5 new, 21 in all)

- `is the camera of the film at the frame of the join, on the last live picture and under the video`: eye, target, field of view and up of the live view against `page.camera('film', manifest.from.time)` of a film stage advanced to `manifest.from.step`. MEASURED: largest difference of any number under 1e-6 on the last live step before `video-in`, under 1e-9 on the step of `video-in` and one second into the video; the film's pose is more than 100 units from the page's own view, so the test cannot pass on the old view.
- `pushes in on the port while it pulls ...`: the view is the page's own on the step before `vacuum-on`; the largest step of the view is under twice the mean step of a 1.5 s move (no jump); at 0.75 s it is between 45 and 55 % of the way; at 1.5 s it is the film's pose; the video does not come in before the push is whole.
- `eases back to the page's own view when the video is given up and the table plays`: with a player that is never ready the view leaves the film's pose on the step the page gives up, the largest step is under 2.5 times the mean step of the move, and 2 s after `tube-run` the view is the page's own view at its scroll (difference under 1e-6). MEASURED in that run: pull at step 168, seal at step 1006, the view leaves the film's pose at step 1367, `tube-run` at step 1379.
- `keeps the page's own view where the video is switched off`: with `bridge.off` every view up to `ball-seal` is the page's own.
- `sounds before the page draws its own picture under the video ...`: see the cue below.

### The pictures at the six sizes

`npm run build` EXIT 0, then `node pipeline/change002/video-join.mjs --pictures`, EXIT 0, 02:20Z to 02:27Z, `out/work/video-join/joins-mend-pictures.json`. MEASURED, mean difference R, G, B of 255 / largest / share of the pixels that differ by more than 8:

| size | join in before the mend | join in now | join out now |
|---|---|---|---|
| 1920x1080 @1 | 50.03, 49.11, 47.52 / 242 / 76.1 % | 4.73, 5.08, 5.19 / 228 / 19.1 % | 5.20, 5.64, 5.90 / 192 / 25.7 % |
| 1920x1080 @2 | 48.32, 47.42, 45.85 / 237 / 71.4 % | 3.87, 4.30, 4.45 / 185 / 9.4 % | 4.20, 4.76, 5.12 / 104 / 10.7 % |
| 1280x720 @1 | 48.74, 47.84, 46.25 / 238 / 72.1 % | 4.75, 5.09, 5.16 / 216 / 18.5 % | 4.86, 5.36, 5.66 / 117 / 18.0 % |
| 1280x720 @2 | 48.44, 47.54, 45.97 / 240 / 71.7 % | 3.93, 4.35, 4.50 / 201 / 10.0 % | 4.26, 4.81, 5.16 / 145 / 11.7 % |
| 390x844 | 47.88, 46.97, 45.35 / 231 / 71.7 % | 6.98, 7.17, 7.19 / 215 / 29.2 % | 5.69, 6.14, 6.42 / 136 / 23.5 % |
| 844x390 | 48.21, 47.29, 45.68 / 234 / 71.1 % | 6.97, 7.15, 7.17 / 231 / 28.7 % | 5.11, 5.58, 5.86 / 126 / 21.9 % |

- The bar (mean under 8 of 255 at each size) is met at all six, MEASURED. Nearest to it: 390x844 at 7.19 and 844x390 at 7.17 (blue), 0.81 and 0.83 under the bar.
- Looked at (`in-live.png`, `in-video.png`, `in-diff-x8.png` at 1920x1080 @1, 390x844 and 844x390): the same picture twice, the port at the same place and size, the arrow sealed in the ball. What is left is the grain of the wall, the edges of the port and the ball, and the light on the arrow, which is the stand-in's draft tier against the live tier, as at the join out.
- The largest single difference is 185 to 231 of 255 at the join in (edges of the arrow and the ball). It is not under any bar that was set; no bar was set for it.

### The cue that was 200 ms late

- MEASURED before its mend (`node pipeline/change002/video-join.mjs --only 1280x720@1 --quality low --hide 12 --out out/work/video-join-time4`, EXIT 0, 02:16Z to 02:19Z; the script now prints the four latest cues by name): the cue is `peel-up`, the last of the 243, due at 31.800 s of the video, sounded at 32.000 s, 200.0 ms late. The next latest in that run: `tube-run`, the first, 34.4 ms late.
- Whose: mine. `peel-up` is `VIDEO.outEvent`, and the video ends `VIDEO.outLag` (0.2 s) after it, so it always fell inside the last `VIDEO.underlay` (0.3 s), where `videoStep` in `src/pages/step3/video/phase.ts` loads the film's end state and the page draws its own picture under the video. On this machine that picture takes longer than the 0.2 s that are left, so the page looked again only after the video had ended and sounded the cue then.
- The mend, in `phase.ts`, one condition: the page's own picture is not loaded while a cue is still to sound (`now < end - VIDEO.underlay || v.sent < events.length`). The cue sounds on its step and the load follows on the same step. The video's last frame holds until the page's picture is there, as before.
- MEASURED after the mend (same command, `--out out/work/video-join-time5`, EXIT 0, 02:28Z to 02:31Z): 243 of 243 cues; late by, mean of the absolute values / worst: first third 3.73 / 7.67 ms, middle 4.30 / 7.70 ms, last 4.18 / 8.20 ms, all 4.07 / 8.20 ms, the 201 after the tab was hidden and shown 4.17 / 8.20 ms. The latest cue is `peel-up` at 8.2 ms. Both bars of the ruling on the clock (under one display frame at 60 Hz on average, under 50 ms at worst) are met in this run.
- Times of that run, MEASURED: asked to fade 2983 ms (2 live pictures), fade in 1550 ms, play asked to first moving frame 183.3 ms (11 display frames), 1928 decoded, 51 dropped, gap median 16.7 ms, p99 33.4 ms, largest 2017 ms; last frame to fade 2205 ms (2068 ms before: the page's picture starts 0.1 s later), fade out 1395 ms, faded to left 7.4 ms. Join in of that run 4.89, 5.24, 5.31; join out 4.83, 5.40, 5.74.
- One cue of one run was over one display frame without being over the bar: `tube-run` at 34.4 ms in the run of 02:16Z, 7.67 ms or less in the run of 02:28Z. It is the first cue, 0.05 s into the video, and falls where the video begins to move. Not mended; under the bar of 50 ms.

### Below the bar, and not known

- Below the bar: nothing MEASURED in this job is below a bar that was set.
- UNKNOWN: how the push in feels under a hand. The camera now moves 1.5 s while the page pulls the arrow; the tests hold that no control is taken longer than before (`longestIgnored`), but no person has moved a pointer through it.
- UNKNOWN: the ease back after a skip before the video. The code eases back (the push counts down once `skipped` is set), but the skip link is offered at 20 s on the table path and at once only during the video, so no run reaches it; no test.
- STATED: on a page given up, the ease back runs while the table begins to play (the view leaves the film's pose at step 1367, `tube-run` at step 1379 in the test run), 1.5 s.
- The stand-in is unchanged: same bytes, same sha256, not sent again.

### The last checks

- `npx vitest run tests/b-video.test.ts`: 21 of 21, EXIT 0 (02:32Z).
- `npm run build`: EXIT 0 (02:21Z).
- `npm test` (whole): EXIT 1, 53 failed, 2197 passed, 29 skipped, in 24 files (02:38Z). None is in a file of this unit. MEASURED: the same 24 files run on a clean checkout of `1df91334` (before the mend) fail the same 53 tests, name for name (`diff` of the two lists of failed tests is empty); 26 of them are in `tests/config.test.ts`. So the push in made no test untrue, and the 53 belong to the base of the branch (STATED: not looked into, not in my files).
- `npm run bots`: EXIT 0, "bots: all clear", keen reached every one of the 37 gags on every seed (02:40Z).
- `npx tsc --noEmit -p .`: EXIT 0 (02:40Z), run last.

## The small file (Order PV5 of the Builder, 2026-11-29, branch `agent/pv-small` from `9ce53f67`)

Written by the assembler helper. MEASURED on its machine (4 cores, 7957 MB, no graphics card, headless Chromium 159.0.8154.6 drawing in software, ffmpeg 8.0.1) unless it says STATED or UNKNOWN.

Why: on a narrow stage the browser shrinks the 1920 wide file about five times, and the page's ground, smooth in the live picture, came out speckled and the port's rims jagged (Order PV4: speckle 1.37 live against 6.80 video at 390 by 844, pixel ratio 1). Two mends were tried there, a blur on the element and a smaller file; the Builder took the smaller file at 960 by 540.

What is built:

- `tools/pinball-video.mjs` makes two files from the same frames in one run when the codec is h264: `pinball.mp4` as before and `pinball.small.mp4`, as wide as `VIDEO.smallUpTo` (960, so 960 by 540). Each has its own entry in the manifest; the small one is one part, `pinball.small.mp4.0.part`. The recipe is `encodeSmall` in `tools/lib/pinball-video-encode.mjs`: the frames made smaller in full range RGB by area, then the same colour words as the large file, libx264 preset slow, High, level 3.2, two passes at 1380 kb/s, `-bf 2`, `faststart`, silent unless `--sound` is given.
- New flag `--keys N`: at most N frames from one key picture to the next, and one wherever the picture changes whole (`-g N` without `-keyint_min`). Without it the tool does what it did (one every second). The large file the site ships since `4f256408` was made that way by hand; with the flag the tool makes it itself. The flag is written into the manifest (`render.keys`).
- The command that makes both: `node tools/pinball-video.mjs --frames /tmp/pvframes --first 5208 --tier draft --quality 19 --keys 1920` (the folder holds the 1,920 joined source pictures 005208.png to 007127.png). It gave `pinball.mp4` 63,968,771 bytes, sha256 3923b408..., byte for byte the file the manifest named before, and `pinball.small.mp4` 5,609,963 bytes, sha256 4b435aae5ae618e1c29a2baf7f5ed9505779a59ba687d50ba6b769afd21ffbf7, 14 key pictures, byte for byte the file tried in Order PV4. About 4 minutes.
- `VIDEO.smallUpTo` in `plan.ts`, and `pickFile` beside it: the file of the stage's size (small up to 960 pixels of drawing buffer, large above) that the browser plays, else one of the other size, else none. `player.ts` asks it once, when the video is mounted, and fetches only that file's parts.
- The buffer's width at that moment: `canvas.width` once `src/main.ts` has sized the stage (a visit: step 3 is mounted after the first page is left). A run that asks for a step (`?step=3`, as `video-join.mjs` does) mounts every page before the stage is sized; the player then takes the width the stage gets next, from `fitPicture` at the starting level. With `video=trace` the trace says `buffer` and `width` (of the file taken).
- `tests/b-video-small.test.ts`, 5 tests: the two sizes in the manifest, the pick at buffers 390, 780, 844, 960, 961, 1280, 1387 and 1920, the pick by the buffer `fitPicture` gives eight windows, the other size where the wanted one is missing or cannot be played.

Measured with the pick in place, on the built site, stepped clock, one still at each join (`in`/`out`: mean difference of the live and the video picture over three channels, of 255; speckle: the standard deviation of the luma over one square of ground, live|video; rims: 99th percentile of the luma's gradient in the port's box, video over live):

| window | buffer | file taken | parts fetched | in | out | speckle | rims |
|---|---|---|---|---|---|---|---|
| 390 by 844 @1 | 390 | 960 | 1 | 4.22 | 2.86 | 1.37\|3.37 | 0.98 |
| 390 by 844 @2 | 780 | 960 | 1 | 4.53 | 2.85 | 2.80\|3.32 | 0.87 |
| 390 by 844 @3 | 780 | 960 | 1 | 4.25 | 2.53 | 2.50\|3.33 | 0.97 |
| 844 by 390 @1 | 693 | 960 | 1 | 4.41 | 2.57 | 3.15\|3.34 | 0.91 |
| 844 by 390 @2 | 1387 | 1920 | 4 | 6.37 | 3.97 | 7.54\|6.82 | 1.06 |
| 844 by 390 @3 | 1387 | 1920 | 4 | 6.19 | 3.80 | 5.82\|6.80 | 1.19 |
| 1280 by 720 @1 | 1280 | 1920 | 4 | 3.90 | 2.94 | 7.95\|6.44 | 0.96 |
| 1920 by 1080 @1 | 1920 | 1920 | 4 | 4.22 | 4.03 | 10.87\|9.46 | 1.09 |

- Pictures in a row at 390 by 844 @1 (the video's clock set a sixtieth at a time, not running; the large file put in the small one's place by the measuring tool, not by the page). Frames 0 to 11, the scene standing: small speckle 3.37 on each, no change from one to the next; large 6.80, change 0.003. Frames 32 to 43, the camera beginning to move over the ground: change of the square from one picture to the next 0.58 small, 1.71 large; the source pictures shrunk to 390 wide by area change 0.87. So the large file shimmers about twice what the pictures themselves move there, the small one moves a third less than they do.
- A visit as a visitor makes it (no step asked, real clock, the level left to the page): 390 by 844 @1 and @3 took the small file (buffer 390 at the mount in both: the page had gone to the low level on this machine), 1280 by 720 @1 the large one; in each only the taken file's parts were fetched.
- The small file against its frames shrunk the same way: PSNR 31.62 dB mean, 26.22 least over all 1,920; the large file 39.30 and 32.58 against the frames at full size. The middle of the scene is busy and 1.4 Mbps is little for it. Not looked at as moving pictures by anyone: UNKNOWN how it reads on a phone.
- The built site here: 85,152,475 bytes (81.21 of the tool's megabytes) without the sound files, which are not on this machine; 5,610,970 more than before. On the Builder's count of 86,590,414 with them (STATED) that makes 92,201,384 bytes (87.93 MB) against `host.maxShippedMb` 95.
- UNKNOWN: a stage that changes its size after the mount (a phone turned on its side, a window made larger) keeps the file it took; a real phone's own shrinking of a video; any clock figure of the small file (start of play, dropped pictures).
- Checks on this tree (MEASURED, 2026-11-29 UTC): `npx tsc --noEmit` EXIT 0 (16:02Z); `npm run build` EXIT 0; `npx vitest run tests/b-video-small.test.ts tests/b-video.test.ts tests/pack-frames.test.ts tests/site-levels-picker.test.ts tests/b-shell-shout-row.test.ts tests/careers-fix.test.ts`: 6 files, 64 passed, EXIT 0 (16:13Z); `npx vitest run` (whole): EXIT 1, 26 failed, 2,833 passed, 40 skipped, 245 files (16:24Z), all 26 in `tests/config.test.ts`, the number and the file the message of `9ce53f67` names as the known reds (STATED there; not run here on the base to compare name for name).
- Not in git: the pieces of the video (`pinball.*.part` is ignored in this folder). The small piece is made by the command above or put there by hand: `src/pages/step3/video/pinball.small.mp4.0.part`, 5,609,963 bytes, sha256 4b435aae5ae618e1c29a2baf7f5ed9505779a59ba687d50ba6b769afd21ffbf7. Without it the page takes the large file at every size (the player drops a file whose pieces are missing).
