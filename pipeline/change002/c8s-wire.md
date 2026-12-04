# Step 4 as a film on the live site (unit c8s-wire)

Owner's order: step 4 (the boss) becomes a film the visitor watches, as step 3 (the pinball) is. The visitor ticks the box, watches, and presses Submit at the end.

## The switch

`BOSS_FILM` in `src/pages/step4/index.ts`, one line; `LIVE.bossFilm` of the same file says it to whoever asks. It is `false`: the site is the playable fight, as it was. With `true`, `prepare()` of that file fetches `video/page.ts` and `video/player.ts`, mounts the player, and `makePage()` returns the fight wrapped by `filmed()`. The fight's code is whole and unedited. The switch stands in that file, beside the import it guards, because the bundler drops an import only behind a value it reads in the same file: with it off the build carries no piece of the film path and no piece of the video (measured: the pieces of the build have the names and count of a build without the film path).

## The table

In the same file, `BOSS_VIDEO`. All frames are film frames (60 a second).

- `joinFrame` 7507: the first frame after the film's own tick of the box (`checkbox` at 7506.00). The visitor's tick stands in for the film's.
- `standFrame` 10069: the hand-back. The body is gone (`boss-gone` 10045.75) and the arrow has not set off (`finish-walk` 10069.75).
- `turnFrame` 10407 and `lastFrame` 10436: the film's own page turn.
- `handBack`: `stand` (the video stands on the frame of the hand-back until the visitor presses the button in it, then runs to its end) or `live` (the video is faded out over the page's own picture). `stand` is the default by the lead's ruling. `live` is kept as a word and built no further: the live page draws the pale day arena where the film shows the dusk ruin.
- `button` and `pressMargin`: the Submit button's box on the frame of the hand-back in px of a 1920 by 1080 picture, and the margin within which a press counts.
- `files`: file name, width, height, pictures a second, the film frame of the file's first picture, seconds, megabytes, mime.

A new video is put in by editing `files` (and the frames, if the cut moved), then:

    node tools/boss-video.mjs --given boss.mp4=<path> [--given boss.small.mp4=<path>]

The tool runs the scene in node with the film frame named at every frame (the directed path of the arrow), writes `manifest.json` (the joins, their hashes, the events to relay, the gag list, the pieces) and `states.json` (page and arrow at the join in and at the hand-back), checks the file against the table and cuts it into pieces under 0.8 of `host.maxFileMb`. The pieces (`boss.*.part`) are ignored by git, as step 3's are.

## The player

One player for both steps: `src/video/player.ts` (`mountPlayer`). `src/pages/step3/video/player.ts` calls it with step 3's numbers. For step 4 it also starts part way into the file, stands on a picture, goes on when told, fades out by itself once the page is no longer stepped, shows the browser's pointer and a ring of light over the button while it stands.

## What the visitor gets (way `stand`)

1. The page as it is until the box is ticked (by the visitor, or by itself at `live.skipLinkAfterSeconds`).
2. On the tick the page takes the arrow and brings it in 0.3 s onto the place the film's arrow has on frame 7507. Then the video is faded in over 0.2 s. If the video is not ready 1 s after the tick, or `?video=off`, the visitor plays the fight as before.
3. The video plays to frame 10069. The page reports `control: 'film'`, so the skip link is offered throughout and the seconds are not counted as control taken. The film's events are relayed by the video's clock, so the sound is the fight's own. No sound was made for this unit.
4. The video stands. The page reports `control: 'pointer'`, `dark()` (so the row of controls keeps its dark backing over the picture: one condition in `src/main.ts`) and a button named by `copy:step4.submit`. The browser's own pointer is shown and a ring of light pulses over the button. A press within 40 px of the button's box, Enter or Space, or 6 s without a press (`LAST.alone`) lets the video run on.
5. The video runs through the walk, the kneel and the blow. On frame 10407 the page is done: the stage turns to step 5 under the video's own page turn, and the video fades out over the arriving page.
6. The skip link during the video puts it on the hand-back at once. Pressed there, it goes to the film's page turn.

## Kit numbers, none changed

- `live.boss.maxSeconds` 45: tick to hand-back 42.70 s. Tick to the last frame 48.82 s, 3.82 s over, plus the visitor's wait of at most 6 s. Reported to the lead.
- `live.controlTakenMaxSeconds` 8: `tools/lib/pinball-video-control.mjs` leaves out every step of a page that reports `film`, so it covers step 4 as written.

## Proofs

- `node pipeline/change002/c8s-wire-join.mjs --way stand|live --part in|back|walk`: builds the site with the switch turned on by a plugin of that run (nothing in `src/` is changed) into `out/work/c8s-wire/`, and measures the joins in the browser. `--part walk` uses no bot and the real mouse: `--press mouse` presses outside the margin and then on the button, without it nobody presses, `--skip` presses the skip link 3 s into the video.
- `node pipeline/change002/c8s-wire-sheet.mjs`: one sheet of a join.
- `node pipeline/change002/c8s-wire-events.mjs`: the film's events by frame.
- `tests/c8s-wire.test.ts`: the switch is off and off is the fight; the record matches the scene; both ways reach step 5; the skip link lands on the hand-back; the arrow lies within 2 px of the film's at the fade's start.

## Known

- The stand-in (Preview 34) is 960 by 540 at 15 pictures a second with a frame label burnt in, and its colour is not tagged. The real file should be tagged BT.709 limited range, as step 3's is.
- The 6 s after which the video goes on by itself are seconds of the wall's clock, counted by the player from the moment the video stands (`stood()` in `src/video/player.ts`), by the lead's ruling: a machine that draws slowly waits 6 s as a fast one does. Where there is no player (the tests of the page alone) the page's clock counts them. Only the seconds the page is seen are counted (`src/video/stand.ts`): while the tab is hidden the count stands still and goes on from where it stood.
- The join in on the step row's bulbs. Until the sky helper's commit 15eed77a the film's picture at the join was lighter than the live page's there by 9 to 11 %: the film's long shadows, `ROOM.tall` 0.4 in `src/arena/roomlight.ts`, went on in one step at the cue DARK (film frame 7506). From 15eed77a they grow in from frame 7508 to 7538. Measured at 960 px, mean red, bulb 3 / bulb 4 / bulb 5 / paper: film 7507 from 15eed77a 111.3 / 192.3 / 93.7 / 215.4 (before 120.5 / 211.8 / 101.4 / 215.4); the live page after the tick 110.8 / 187.5 / 92.6 / 212.6. What is left is 0.5 to 2.5 %. The stand-in was drawn before 15eed77a and still shows the old light.
- What is left at the join in (0.5 to 2.5 %) is the number of samples a picture is made of. With one sample (the live site, `frame()` in `src/core/renderer.ts`) the key light stands at the middle of its disk; with a tier's samples (`samples(count)` in `src/core/sampler.ts`; `tiers.*.samplesPerFrame` in `config/showcase.json`: draft 2, review 8, final 24) it stands at as many points of the disk, and the key falls off by position. Measured, the boss page at rest, 960 px, mean red, bulb 3 / bulb 4 / bulb 5 / paper: live high 109.2 / 186.5 / 92.2 / 212.8; draft 111.4 / 192.3 / 93.7 / 215.4; review 113.5 / 196.5 / 95.8 / 213.8; final 111.3 / 190.9 / 93.4 / 208.0. The key alone on the paper: live 189.9, draft 192.9, final 184.4; the dome alone 66.2 in all three; no shadow in the box. So the gap depends on the tier the real file is drawn at: on the paper 1.2 % lighter at draft, 2.3 % darker at final. Step 3's page at rest shows the same: paper live high 220.2, draft 223.0, final 214.9. The video file's colour conversion adds nothing on the paper (215.4 drawn, 215.4 shown); the small orange bulb 4 loses 3 % in the 960 px stand-in. Nothing is changed for it, by the lead's ruling: the sampler and the tiers' counts are not this helper's, and the join is crossed by a 0.2 s fade.
- The fight's events of round two (`src/boss/fight/events.ts`, 78 between film frames 8868 and 9666, nine names beginning `fight-`) are sent by one line in the step of `src/pages/step4/index.ts`, in the film only and only where there is a film frame. They are in the record of the boss video and pass through the page of the video as the others do. The record holds 201 events since the camera head 7f9390d0 took the darts out of round two (643 before: 442 fewer, dart-fire 178, dart-hit 84, shot-round 84, shield-glance 90, weak-tell 3, boss-heal 2, step 1); the 78 are among them. No sound hangs on them: `src/audio/cues.ts` has no row for their names, by the lead's ruling, until the hold on sound is lifted.
- After a press of the skip link the stage does not offer it again on that page: at the hand-back the visitor presses the button, or waits the 6 s.
- The site's pointer (`src/ui/pointer.ts`) holds a press shorter than one drawn picture for one picture and reads it where the pointer is when that picture is drawn. So a press beside the button, followed by a move onto the button before the next picture is drawn, counts as a press on the button. Measured on a machine without a graphics card, where a picture at the stand takes about 1 s. At 60 pictures a second the move would have to be made in under 17 ms; it takes a picture rate of a few pictures a second or less (an estimate, not a measure). Left as it is by the lead's ruling. The walk lets two pictures pass between its two presses.
- On that machine the video went on by itself 8.2 s after it stood, not 6: the 6 s are looked at once a drawn picture. At 60 pictures a second it goes on within one picture after 6 s (a test holds it).
- The finish takes the film's marks wherever the stage runs in film mode, the address `?mode=film` and the visitor who asks for less motion among them: that lens is left as it is. A still by beat is drawn on a stage in film mode too, so the guard stills of the finish ask for the live site's marks by a word of their own, `--marks live`, which `tools/still.mjs` alone gives; without the word nothing is changed (`src/pages/step4/marks.ts`, off by default, set and put back in `renderStill` of `src/app.ts`). Measured: with no word 0 of 15600 pictures of the boss scene differ from before; with the word the 396 pictures of film frames 9668 to 10155 take the live marks; the three guard stills of the finish (0.35 and 1) are the same to the pixel with and without it.
- Red beyond the base's 48 on this branch since the camera and sky heads were taken (7f9390d0, e6ee844e), not mended here: `tests/c8s-sky.test.ts` (the strike of round two) and `tests/c8-wounds.test.ts` (the rows `change` and `change-run`: one of the two is found).
