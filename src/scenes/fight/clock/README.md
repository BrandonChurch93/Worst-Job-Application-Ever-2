# The clock of the fight scene

Kept by the fight helper (keeper of the sheet). One page. Nobody types a frame: ask the clock by bar and beat.

## What is in the folder

| File | What it is | Who changes it |
|---|---|---|
| sheet.json | The director's cue sheet in bars and beats, byte for byte | the director reissues it; the keeper copies it in |
| map.json | The director's map of the 55-bar cut, byte for byte | the same |
| cut.json | The few choices that are in neither: frame 0 (running 5.1), the end (bar line 56), the bars that are dropped, the one stop, the sequences' bar lines | the keeper, on the director's or wiring's word |
| borders.json | The BORDER OUT block of each sequence page and the late rulings of its two pages, typed by script from the choreography | the keeper |
| generate.mjs | Reads the four files, checks them, writes table.ts. `node src/scenes/fight/clock/generate.mjs`; `--check` writes nothing | the keeper |
| table.ts | GENERATED: GRID, BARS, STOPS, SEQUENCES, CUES, CAPTIONS, BORDERS, each with its scene frame | nobody by hand |
| index.ts | The functions | the keeper |

## How a place is written

`'26.2'` is beat 2 of running bar 26; `'26.2+'` the eighth after it; `'26.2e'` and `'26.2a'` the sixteenths before and after that eighth; `'56.1'` the bar line on which the fixed part begins. Bar numbers never change, whatever the cut drops.

## What a layer file calls

```ts
import { at, exact, within, ramp, since, acted, span, sequenceAt, beatAt, nameAt, trackSecondsAt, CUES, CAPTIONS, BORDERS, SEQUENCES } from '../clock'

at('26.2+')                      // the scene frame of that eighth, a whole number
within(frame, '25.3', '25.4')    // true from the first place up to, not with, the second
ramp(frame, '26.1', '26.2+')     // 0 before, 1 after, straight between: how far a move has come
since(frame, '25.1')             // frames since a hit (negative before it)
span('s4')                       // { from, until } of a sequence in scene frames
```

- Scene frame 0 is running 5.1, where the page breaks. Bars 1 to 4 are negative and are for sound only.
- 60 frames a second. A beat is 28.575 frames, a bar 114.3: so a place is the whole frame NEAREST to its second of the track, never more than 1/120 s off. Do not add 28 or 114 to a frame; ask for the next place by name.
- Every function is plain: the same frame in, the same number out; nothing is kept between frames.

## The one stop (40.3)

`acted(frame)` is the scene frame itself, except that from 40.3 the acting holds on the frame of the hit for four frames more and then runs a little faster, so that it has caught up on 40.4. The track runs on. The scene's driver asks EVERY picture layer with `acted(frame)`, so that all of them stop together, and asks sound and words with the scene frame. A layer never calls `acted` itself.

## Dropping bars

Set `"dropped": [1, 2, 3, 4]` or `"dropped": [45]` (or both) in cut.json and generate again. A dropped bar keeps its number and takes no time: every place in it becomes its bar line, its cues are marked `dropped`, and no shot is touched. `GRID.trackSecondsAtOrigin` then says where in the cut track frame 0 lies, and `GRID.frames` on which frame the fixed part begins.

## For sound

`trackSecondsAt(frame)` gives the second of the cut track that sounds on a scene frame. The first sample of the track lies `GRID.trackSecondsAtOrigin * 60` frames before frame 0.

## Proof

`tests/c8s-fight-clock.test.ts`: the table is what the generator writes; no mismatch of the sheet against the map; every cue, caption, sequence and border stands on the clock's frame for its bar and beat; the stop holds, never runs backward and has caught up.

## The second clock: the cut of 53 bars (plan53)

The new plan of the fight plays 53 whole bars and the walk begins on bar line 54. Its clock stands in `plan53/` beside this one and changes nothing here: sheet.json and table.ts of the 55-bar cut are the same files, byte for byte, and no file of the 55-bar cut reads the new folder.

| File | What it is |
|---|---|
| plan53/MAP-53-bars_KEEPS-76.json | The sound helper's measured map of the cut, byte for byte: for each bar its bar of the track as it came, its start and its eighths |
| plan53/cut.json | Frame 0 (running 5.1, as here), the end (bar line 54), the seven sequences, which bar of the track each bar is, the one stop, and what is still pending (nothing now) |
| plan53/sheet.json | The cue sheet of the new plan: bars 1 to 8 and the lines and the power-up (21 to 28) carried from this sheet, word for word; the other bars the planners' rows shortened to cues in the keeper's words |
| plan53/borders.json | A border on every sequence line: 5.1 and 9.1 carried from this cut, the others typed from the rows and the rulings |
| plan53/table.ts | GENERATED: `node src/scenes/fight/clock/generate.mjs --plan plan53`. Also TRACK (each bar's bar of the track and of the 55-bar cut) and RUNS |
| plan53/index.ts | The same functions under the same names, for this cut |
| make.ts | The functions for any table. index.ts is not built from it; the test proves the two answer alike |
| plan.json, now.ts | The switch: `"cut55"` as committed. `clock` of now.ts is then this clock itself |

```ts
import { at, within, ramp, today, RUNS, TRACK } from '../clock/plan53'

at('21.1')            // the scene frame of bar 21 beat 1 OF THE 53-BAR CUT
today(at('21.1'))     // { frame: the scene frame of the 55-bar cut on the same place of the music (its 17.1), run }
```

- A bar number of the new plan is a bar of this cut, not of the 55-bar cut: bars 13 to 32 here are bars 9 to 28 there (so the lines and the power-up, 17 to 24 there, are 21 to 28 here); 33 and 34 are 31 and 32; 35 to 40 are 34 to 39; 41 to 49 are 41 to 49; 50 to 53 are 52 to 55. Bars 9 to 12 here are new. Bars 29, 30, 33, 40, 50 and 51 of the 55-bar cut are not played.
- `today(frame)` gives the frame of the 55-bar cut for a frame of this cut: one whole shift for each run of shared bars, so an old cell asked with that frame plays here frame for frame as it plays there, under half a frame off the track.
- The one stop is on 40.4: the acting holds four frames after the frame of contact and has caught up on 40.4+. Everywhere else `acted(frame)` is the frame.
- The scene has 5601 frames against 5829: 228 fewer.

Proof: `tests/c8s-fight-clock53.test.ts`.
