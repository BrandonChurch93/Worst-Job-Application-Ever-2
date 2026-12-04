# Red files of the suite on 29bb76a6, each run alone on three commits (fight helper, 16:27Z, December 2)

MEASURED. The suite on 29bb76a6 (fresh build, worktree clean, scratch stashed): `SUITE EXIT 1 at 2026-12-02T15:57:23Z`; Test Files 21 failed | 275 passed | 9 skipped (305); Tests 62 failed | 3244 passed | 41 skipped (3347). My 12 fight files: all 12 green (none among the 21).
Frames check of the live site on 29bb76a6: `frames: 8 pictures, 8 the same to the pixel, 0 px differ in all`, `FRAMES EXIT 0 at 2026-12-02T16:06:20Z` (disk 977M at its start; in its first 30 seconds I ran two probes in my join tree, not in the worktree: said so, it should not have been).
Each of the 21 files then alone: on 29bb76a6 (my worktree), on ee2da368 (wja-merge, 447 commits behind my branch; porcelain 1 line there before and after, the untracked audio/mix/review-alt.json, not mine), and on 698f8afa (what origin/agent/c8s-fight holds; my worktree detached, fresh build, then back on the branch at 29bb76a6, 0 lines, built again).

| file | whose, by its subject (my reading, not stated to me) | 29bb76a6 alone | 698f8afa alone | ee2da368 alone | reading |
|---|---|---|---|---|---|
| tests/b-pinball-show.test.ts | pinball helper | 2 red, EXIT 1 at 2026-12-02T16:08:00Z | 2 red, EXIT 1 at 2026-12-02T16:20:25Z | 0 red, EXIT 0 at 2026-12-02T16:08:53Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/b-pinball.test.ts | pinball helper | 3 red, EXIT 1 at 2026-12-02T16:09:03Z | 3 red, EXIT 1 at 2026-12-02T16:20:37Z | 0 red, EXIT 0 at 2026-12-02T16:09:11Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/b-video.test.ts | config / video (the lead's four) | 1 red, EXIT 1 at 2026-12-02T16:10:21Z | 1 red, EXIT 1 at 2026-12-02T16:21:56Z | 1 red, EXIT 1 at 2026-12-02T16:11:25Z | red on all three |
| tests/c8s-boss-blows.test.ts | boss helper | 4 red, EXIT 1 at 2026-12-02T16:11:32Z | 0 red, EXIT 0 at 2026-12-02T16:22:03Z | 0 red, EXIT 1 at 2026-12-02T16:11:33Z | GREEN on what origin holds, RED on 29bb76a6: my unpushed commits changed what it reads (file not in ee2da368: "No test files found") |
| tests/c8s-boss-bolt.test.ts | boss helper | 1 red, EXIT 1 at 2026-12-02T16:11:40Z | 0 red, EXIT 0 at 2026-12-02T16:22:07Z | 0 red, EXIT 1 at 2026-12-02T16:11:41Z | GREEN on what origin holds, RED on 29bb76a6: my unpushed commits changed what it reads (file not in ee2da368: "No test files found") |
| tests/c8s-boss-pin.test.ts | boss helper | 1 red, EXIT 1 at 2026-12-02T16:11:50Z | 0 red, EXIT 0 at 2026-12-02T16:22:12Z | 0 red, EXIT 1 at 2026-12-02T16:11:51Z | GREEN on what origin holds, RED on 29bb76a6: my unpushed commits changed what it reads (file not in ee2da368: "No test files found") |
| tests/c8s-boss-stab.test.ts | boss helper | 2 red, EXIT 1 at 2026-12-02T16:12:02Z | 0 red, EXIT 0 at 2026-12-02T16:22:18Z | 0 red, EXIT 1 at 2026-12-02T16:12:04Z | GREEN on what origin holds, RED on 29bb76a6: my unpushed commits changed what it reads (file not in ee2da368: "No test files found") |
| tests/c8s-boss-swipe.test.ts | boss helper | 1 red, EXIT 1 at 2026-12-02T16:12:20Z | 0 red, EXIT 0 at 2026-12-02T16:22:23Z | 0 red, EXIT 1 at 2026-12-02T16:12:22Z | GREEN on what origin holds, RED on 29bb76a6: my unpushed commits changed what it reads (file not in ee2da368: "No test files found") |
| tests/config.test.ts | config / video (the lead's four) | 28 red, EXIT 1 at 2026-12-02T16:12:30Z | 28 red, EXIT 1 at 2026-12-02T16:22:27Z | 26 red, EXIT 1 at 2026-12-02T16:12:38Z | red on all three |
| tests/cut-of-build.test.ts | pinball / cut (the lead's four) | 2 red on the second run (the first timed out in its hook under load), EXIT 1 at 2026-12-02T16:13:00Z | 2 red, EXIT 1 at 2026-12-02T16:23:00Z | 0 red, EXIT 0 at 2026-12-02T16:13:45Z | red on 29bb76a6 and on 698f8afa, green on ee2da368: came in with the 447 commits between, before my unpushed ones |
| tests/harness-approved.test.ts | harness / rough cut / site | 1 red, EXIT 1 at 2026-12-02T16:13:50Z | 1 red, EXIT 1 at 2026-12-02T16:23:04Z | 0 red, EXIT 0 at 2026-12-02T16:13:55Z | red on 29bb76a6 and on 698f8afa, green on ee2da368: the approved pictures (my worktree lacks the untracked folder references/approved, wja-merge has it) or the 447 commits; not my unpushed ones |
| tests/pack-site.test.ts | harness / rough cut / site | 1 red, EXIT 1 at 2026-12-02T16:14:03Z | 1 red, EXIT 1 at 2026-12-02T16:23:08Z | 0 red, EXIT 0 at 2026-12-02T16:14:10Z | red on 29bb76a6 and on 698f8afa, green on ee2da368: the approved pictures (my worktree lacks the untracked folder references/approved, wja-merge has it) or the 447 commits; not my unpushed ones |
| tests/pinball-stage-out.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:14:36Z | 1 red, EXIT 1 at 2026-12-02T16:23:31Z | 0 red, EXIT 0 at 2026-12-02T16:14:53Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/pinball-stage.test.ts | pinball helper | 3 red, EXIT 1 at 2026-12-02T16:15:10Z | 3 red, EXIT 1 at 2026-12-02T16:23:48Z | 0 red, EXIT 0 at 2026-12-02T16:15:25Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/polish-ball.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:15:33Z | 1 red, EXIT 1 at 2026-12-02T16:23:56Z | 0 red, EXIT 0 at 2026-12-02T16:15:40Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/polish-gate.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:15:54Z | 1 red, EXIT 1 at 2026-12-02T16:24:09Z | 0 red, EXIT 0 at 2026-12-02T16:16:07Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/polish-lamps.test.ts | pinball / cut (the lead's four) | 5 red, EXIT 1 at 2026-12-02T16:16:38Z | 5 red, EXIT 1 at 2026-12-02T16:24:44Z | 0 red, EXIT 0 at 2026-12-02T16:17:17Z | red on 29bb76a6 and on 698f8afa, green on ee2da368: came in with the 447 commits between, before my unpushed ones |
| tests/polish-port.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:17:27Z | 1 red, EXIT 1 at 2026-12-02T16:25:04Z | 0 red, EXIT 0 at 2026-12-02T16:17:36Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/polish-save2.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:17:50Z | 1 red, EXIT 1 at 2026-12-02T16:25:23Z | 0 red, EXIT 0 at 2026-12-02T16:18:09Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |
| tests/roughcut.test.ts | harness / rough cut / site | 1 red, EXIT 1 at 2026-12-02T16:18:16Z | 1 red, EXIT 1 at 2026-12-02T16:25:29Z | 0 red, EXIT 0 at 2026-12-02T16:18:20Z | red on 29bb76a6 and on 698f8afa, green on ee2da368: the approved pictures (my worktree lacks the untracked folder references/approved, wja-merge has it) or the 447 commits; not my unpushed ones |
| tests/table-runner-roll.test.ts | pinball helper | 1 red, EXIT 1 at 2026-12-02T16:18:29Z | 1 red, EXIT 1 at 2026-12-02T16:25:38Z | 0 red, EXIT 0 at 2026-12-02T16:18:37Z | red on 29bb76a6 and on 698f8afa with the same test names, green on ee2da368: came in with the 447 commits between, not with my unpushed ones; red alone, so not the load |

## The failing test names, side by side

### tests/b-pinball-show.test.ts

On 29bb76a6:
- order P1, item 7: the ball ricochets across the Office tier in the frenzy > every event from the end of the frenzy on stays on its step
- order P1, item 7: the ball ricochets across the Office tier in the frenzy > from 32 s on the page, the machine and the arrow are in the very state the old path leaves them in

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/b-pinball.test.ts

On 29bb76a6:
- the frenzy in the film > hammers the ball at least eight times a second in the office and four on the street, every strike of them as hard as a strike gets
- the frenzy in the film > opens and shuts twice: in the office when its numbers say, and on the street until the bank has fallen
- the frenzy in the film > pays coins from the rail while the ball rides the highway and its spiral, so that no second from the frenzy on the street to the bat's save is without a strike

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/b-video.test.ts

On 29bb76a6:
- the video is of the scene as it is built now > carries the state and the hash of the film at both joins, and its events between them

On 698f8afa:
- the same names

On ee2da368:
- the same names

### tests/c8s-boss-blows.test.ts

On 29bb76a6:
- the boss answers the blows of the list and nothing else > keeps every dent: one more with each blow, none ever gone, none ever cold
- the boss answers the blows of the list and nothing else > tears a plate only under the heaviest blows
- the boss answers the blows of the list and nothing else > the list is in order of its frames and lies inside round two
- where the boss stands in round two > has a back to stand on and blades that reach, told as they are drawn: the deck beside the long barrel, the barrel along the middle, the helm ahead, standing and knocked

On 698f8afa:
- none (green)

On ee2da368:
- the file is not in that commit

### tests/c8s-boss-bolt.test.ts

On 29bb76a6:
- the long barrel fires two bolts in round two > leaves along the nose, east, and falls on its way

On 698f8afa:
- none (green)

On ee2da368:
- the file is not in that commit

### tests/c8s-boss-pin.test.ts

On 29bb76a6:
- in the film the boss of round two stands where one table of the frame says > he turns to the arrow of round two no faster than the rate save in the wheel from the second beam to the third, and holds the three headings the fight asked for

On 698f8afa:
- none (green)

On ee2da368:
- the file is not in that commit

### tests/c8s-boss-stab.test.ts

On 29bb76a6:
- a fore leg spears the floor where the arrow stood > is drawn where it is told, knee and foot, and the arrow is never in the leg
- a fore leg spears the floor where the arrow stood > is one path by the frame: wound back, down on the point, planted, out again

On 698f8afa:
- none (green)

On ee2da368:
- the file is not in that commit

### tests/c8s-boss-swipe.test.ts

On 29bb76a6:
- the north fore leg sweeps its blade before the face > is one path by the frame: wound back, through the nose line on the cut, down again

On 698f8afa:
- none (green)

On ee2da368:
- the file is not in that commit

### tests/config.test.ts

On 29bb76a6:
- a name that does not exist > a key names a missing beat
- a name that does not exist > a key names a missing camera
- a name that does not exist > a key names a missing unit
- a name that does not exist > a sheet names a missing camera
- a name that does not exist > a sheet names a missing unit
- a name that does not exist > a still names a missing beat
- a name that does not exist > a still names a missing camera
- a name that does not exist > a still names a missing unit
- a name that does not exist > the camera name film always exists, for a key, a sheet and a still
- an approved image is missing > a key names an image that is not there
- an approved image is missing > the image of a key
- failing loudly > throws with every problem in the message
- names that must be a beat, a key or a cue > an entry of deliver.cardLoop.candidates is not a key
- names that must be a beat, a key or a cue > cursor.armsOnlyInBeat is not a beat
- names that must be a beat, a key or a cue > the table of events to cues names a cue that audio.sfx does not have
- sums and rates > budget.phaseHours adds up to less than budget.runHours
- sums and rates > budget.phaseHours adds up to more than budget.runHours
- sums and rates > film.fps equal to both rates is accepted
- sums and rates > film.fps is not a whole multiple of deliver.cardLoop.fps
- sums and rates > film.fps is not a whole multiple of film.previewFps
- sums and rates > film.units adds up to more than film.maxSeconds
- the beats of a page > do not start at zero
- the beats of a page > end before the page does
- the beats of a page > leave a gap
- the beats of a page > overlap
- the real config > finds every approved image the config names
- the real config > has no problems
- the real config > has no problems as an unbroken clone

On 698f8afa:
- the same names

On ee2da368:
- a name that does not exist > a key names a missing beat
- a name that does not exist > a key names a missing camera
- a name that does not exist > a key names a missing unit
- a name that does not exist > a sheet names a missing camera
- a name that does not exist > a sheet names a missing unit
- a name that does not exist > a still names a missing beat
- a name that does not exist > a still names a missing camera
- a name that does not exist > a still names a missing unit
- a name that does not exist > the camera name film always exists, for a key, a sheet and a still
- an approved image is missing > a key names an image that is not there
- an approved image is missing > the image of a key
- failing loudly > throws with every problem in the message
- names that must be a beat, a key or a cue > an entry of deliver.cardLoop.candidates is not a key
- names that must be a beat, a key or a cue > cursor.armsOnlyInBeat is not a beat
- names that must be a beat, a key or a cue > the table of events to cues names a cue that audio.sfx does not have
- sums and rates > budget.phaseHours adds up to less than budget.runHours
- sums and rates > budget.phaseHours adds up to more than budget.runHours
- sums and rates > film.fps equal to both rates is accepted
- sums and rates > film.fps is not a whole multiple of deliver.cardLoop.fps
- sums and rates > film.fps is not a whole multiple of film.previewFps
- the beats of a page > do not start at zero
- the beats of a page > end before the page does
- the beats of a page > leave a gap
- the beats of a page > overlap
- the real config > has no problems
- the real config > has no problems as an unbroken clone

### tests/cut-of-build.test.ts

On 29bb76a6:
- first alone run (16:13:00Z): the file's hook timed out in 10000 ms (another helper's tests were running: RED UNDER LOAD in that run)
- second alone run, `ALONE 29bb76a6 tests/cut-of-build.test.ts (second run) EXIT 1 at 2026-12-02T16:28:38Z`: the same two names as on 698f8afa and as in the suite

On 698f8afa:
- the files of cut/ > are, byte for byte, what this build gives: run npm run cut and commit cut/ when this fails
- the plan a mix is laid by > is read from the committed cut list and carries the sum of that file

On ee2da368:
- none (green)

### tests/harness-approved.test.ts

On 29bb76a6:
- the approved images at startup > in this repo the folder is there and holds every image the config names

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/pack-site.test.ts

On 29bb76a6:
- the packs of the unit site > R2: the six pages at rest in order, then the 19 keys as controls, nothing written on any

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/pinball-stage-out.test.ts

On 29bb76a6:
- the cameras that look in over the apron > switches only on a cut of the film, and never touches what the page draws

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/pinball-stage.test.ts

On 29bb76a6:
- the cameras of the pinball machine > cuts inside the beats and never beside a hit
- the cameras of the pinball machine > shakes a little on a hard hit and is still again half a second later
- the cameras of the pinball machine > shows every key of the film through the camera the key names

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/polish-ball.test.ts

On 29bb76a6:
- the ball off a visitor's flipper > leaves the film as it was: the take replayed gives the same state every three seconds

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/polish-gate.test.ts

On 29bb76a6:
- the ball's first frames out of the port, in the film > moves no event of the film's machine

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/polish-lamps.test.ts

On 29bb76a6:
- a ball over a window in the floor > brings the brighter light up over four frames from the frame the middle of the ball is over the glass
- a ball over a window in the floor > draws a frame from a kept state as it draws it stepped from the start, in the middle of a rise
- a ball over a window in the floor > draws and saves what it did with no ball in reach of a window
- a ball over a window in the floor > leaves the ball its place, its speed and its roll across the white window and the amber one
- a ball over a window in the floor > steps the machine and the page as before on every frame of the film: the saved state without the count is the same

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/polish-port.test.ts

On 29bb76a6:
- the machine page's own moments in the film > moves no event of the take

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/polish-save2.test.ts

On 29bb76a6:
- the film's take of the machine > holds every gate at its one number and moves no event of the film's machine

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/roughcut.test.ts

On 29bb76a6:
- the rough cut plan > shows only approved images that exist

On 698f8afa:
- the same names

On ee2da368:
- none (green)

### tests/table-runner-roll.test.ts

On 29bb76a6:
- the rail shot of the film > has the roll set on its first frame and gone on the first frame after it

On 698f8afa:
- the same names

On ee2da368:
- none (green)

## The five boss files on 29bb76a6: what each says (MEASURED, the first failing line of each test)

### tests/c8s-boss-blows.test.ts
- AssertionError: expected 11997 to be less than 9558
- AssertionError: expected 15 to be 32 // Object.is equality
- AssertionError: expected 2 to be 6 // Object.is equality
- TypeError: Cannot read properties of undefined (reading 'frame')

### tests/c8s-boss-bolt.test.ts
- AssertionError: expected 6.283185307179586 to be less than 0.001

### tests/c8s-boss-pin.test.ts
- AssertionError: frame 9366: expected 0.22355319896240555 to be less than or equal to 0.15

### tests/c8s-boss-stab.test.ts
- AssertionError: the boss faces him, where he stood and 40 px farther south: expected 0.18255743197795038 to be less than 0.03
- AssertionError: frame 8900 leg 0: foot 736,667,-6, told 716,695,0: expected 34.89291460821897 to be less than 12

### tests/c8s-boss-swipe.test.ts
- AssertionError: expected -6.283185307179586 to be close to +0, received difference is 6.283185307179586, but expected 0.0005

## The same six boss files in my local join (join2 on de41714c with the boss helper's later work and my scratch 2d4e1637, lengths as that join sets them), one run

`JOIN2 BOSS-FILES EXIT 1 at 2026-12-02T16:27:02Z`: c8s-boss-swipe, c8s-boss-pin, c8s-boss-bolt GREEN; c8s-boss-blows 4 red (the same four names), c8s-boss-stab 2 red, c8s-boss-away 3 red.
- TypeError: Cannot read properties of undefined (reading 'frame')
- TypeError: Cannot read properties of undefined (reading 'frame')
- AssertionError: expected { y: 193.45886859482917, …(3) } to match object { heat: +0, soft: +0 }
- AssertionError: expected 11997 to be less than 9558
- AssertionError: expected +0 to be 1 // Object.is equality
- AssertionError: expected 2 to be 6 // Object.is equality
- TypeError: Cannot read properties of undefined (reading 'frame')
- AssertionError: the drag runs along the pull home: expected 0.9499996559158025 to be greater than 0.99
- AssertionError: frame 8900 leg 0: foot 776,669,1, told 757,697,0: expected 34.37918959975901 to be less than 12
