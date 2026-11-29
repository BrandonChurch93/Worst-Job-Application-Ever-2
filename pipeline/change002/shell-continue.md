# Shell helper, branch agent/b-shell-continue: Continue on step 2 (change note 004, item 3)

Written 01:40Z on 9ab2b078 (the trial's head when this branch was made). These notes stand in a file of their own and not at the end of shell.md: the trial's head does not hold my pins branch yet, so two branches adding lines at the end of shell.md would not merge cleanly. Decision mine; the lines go into shell.md once the trial holds both.

## Rulings carried in
- The Builder's ruling on the A1 table (about 01:25Z): GULP_RAISE stays 0.08; 0.35 stays in the ball; the pins branch is merged by the Builder; no merge commits by me; scratch worktrees removed (/tmp/livewt, /tmp/a1wt, /tmp/trialwt, /tmp/nowwt, each EXIT 0); next point (a) on this branch.
- The Builder's answer to my open list (about 01:35Z): his "about 0.9 s" was from memory and is dropped; the index's 1.11 s is the truth for the trial, the kept take's 1.586 s is not; no mend for the keen and the clumsy visit; measure the fastest crank and the visit without sound; a mend only if the fastest crank breaks the rule; the seams wait for the trial's new head.

## What the code does (read on 9ab2b078)
- `src/audio/cues.ts`: `waitsFor = { step2: 'step2.crank.1' }`. `src/audio/index.ts` `owed(page)`: false when the sound is not ready or has no backend; else true while a booking of that line ends after the sound's clock. The booking's end is its start plus the line's seconds, and those are the seconds of the index row (`keep(f.id, f.seconds)`, `take.seconds`), not the length of the decoded file.
- A live line is asked with no limit on its wait (`LiveDesk.ask` gives `Infinity`): it is booked at its event and starts after the line being said and the gap. So the wait is owed from `crank-full` on, not from the line's start.
- `src/pages/step2/index.ts`: `held = io.wait === true`; the press of Continue and the idle press are behind `!held`; Skip is not. The row closes without asking the wait: the crank coasts under `COAST.least`, `ENTER.held` 0.4 s, `ENTER.out` 0.5 s, then `field-done`.
- The crank takes at most 0.5 rad a step (240 steps a second), 3 turns by hand, and is live only when its row is open (`ENTER.long` 0.86 s after `volume-sign`). The runaway is the page's own.

## MEASURED (the site's own sound engine on a stepped clock, no browser, seed 20261124)
`node pipeline/change002/shell-continue-fast.mjs`, EXIT 0:

| visit | volume-sign | crank-full | 4a ends | 4b starts | 4b ends | Continue pressable (last field-done) | pressed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| keen | 48.733 | 52.900 | 51.632 | 52.900 | 54.010 | 54.533 | 55.167 |
| fastest crank (keen elsewhere, 38 steps of 0.5 rad from 49.596) | 48.733 | 51.900 | 51.632 | 51.932 | 53.042 | 53.533 | 54.167 |

- The crank cannot be full before 4a has ended on this visit: full comes 3.167 s after the sign, 4a lasts 2.899 s. 4b is still behind the gap of 0.3 s and starts 0.032 s after it is asked. Continue is pressable 0.49 s after 4b's end. The rule holds; no mend.
- Not measured: a visit on which 4a itself starts late. On the keen visit the line before 4a (line.step1.shredded.0) ends 38.258 and the sign comes at 48.733.

`node pipeline/change002/shell-continue-off.mjs`, EXIT 0, keen and clumsy:

| sound | lines booked | step 2 held | Continue pressable after crank-full | visit ends |
| --- | --- | --- | --- | --- |
| on | 13 | 1.117 s | 1.633 s keen, 1.650 s clumsy | 165.9 s, 207.07 s |
| muted after it was allowed | 13 | 1.117 s | the same | the same |
| never allowed (state locked) | 0 | 0 s | the same | the same |
| the sound's clock stopped 0.5 s after crank-full (made up) | 5 | to the end of the run | the same | not finished at 600 s, Continue never pressed |

- Muted: the engine books and plays every line with its output at 0, so Continue is held for a line nobody hears, 1.117 s from crank-full, which is 0.52 s less than the page's own acting. Never allowed, loading or silent: nothing is booked and nothing is owed.
- The one way to hang that I find: the sound's clock (the AudioContext's time) standing still while the page goes on. The wait then never ends, the idle press is held too, and only Skip turns the page. Whether a browser gets there is UNKNOWN: the engine stops the clock itself when the page is hidden and starts it again on return, and asks it to run on every event of the page. No mend made (the Builder's word is needed). The smallest one I see: the wait counted on the page's own time from the moment it is owed, with the line's end as its limit.

## The real file (the Builder's attachment, sha256 ced21196... as in the index)
- MEASURED with ffmpeg: line.step2.crank.1.mp3 decodes to 55296 samples at 48000, 1.152 s; the last 10 ms over -40 dB ends at 1.10 s, over -60 dB at 1.12 s. The wait ends at 1.11 s by the index. What a browser decodes it to is UNKNOWN.

## Checks on 9ab2b078 plus these files
- `npx tsc --noEmit`: EXIT 0. `npx vitest run tests/b-voice.test.ts tests/b-shell-wait.test.ts`: EXIT 0, 43 of 43. No file under src/ or tests/ is touched.
