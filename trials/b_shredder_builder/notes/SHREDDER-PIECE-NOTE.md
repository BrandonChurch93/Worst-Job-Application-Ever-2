# The shredder piece on wiring's tip a4eee659

Written Thu Dec 3 04:14:52 UTC 2026 (9:15 PM MT, December 2) by the shredder helper. Nothing pushed. Lay nothing before the Builder's word.

## The piece

- ONE patch, one commit: `shredder-piece-on-a4eee659.patch`, md5 59b796043a1b045cd61fc9b744fd689f, 92,174 bytes. Made by `git format-patch --stdout a4eee659..91b0dcdf`. Lay it with `git am`.
- Base: a4eee6590e398c6426493b014bd04b0af1cc4b79. Local commit 91b0dcdff1ae5d86d042a3ddf9ca654f13b983d3, tree 8bac09b886dc8693d7a07a6788ea56a18374bdd4, branch agent/c8s-shredder-piece, author Brandon Church, trailer Co-authored-by: Perplexity.
- Files, six, all under src/pages/step1: real/air.ts, real/machine.ts, real/shreds.ts, real/shredsShape.ts, resume/index.ts, resume/script.ts. 601 lines in, 73 out. Nothing under src/cursor, tests, tools, cut, content, kit, config, src/film or src/film-order.json.
- It enters with every switch OFF. With them off the film and the site are those of a4eee659 to the pixel (gates below).

## The switches, all four false in the commit

They are constants in the code, not keys of src/film-order.json. They nest: none of the three inner ones does anything unless CINE.on is true, so it is all four on or all four off (the Builder's ruling of 9:03 PM MT).

| Switch | Where | What it changes | Frames it adds | First frame it moves |
| --- | --- | --- | --- | --- |
| CINE.on | src/pages/step1/resume/script.ts, line 203 | The lens and the acting of the whole beat from the wind to the tray: the near view of the mouth, the paper tug, the loss, the drag | 0 | 2419 (the picture only; no event moves) |
| DRAG_LONG.on | the same file, line 205 | The longer drag: three blows, his arms braced on the machine, the last pull in three stages, the splinters, the lens held to 2916 | 72 inside step 1, none to the film | 2867 (strips-zip goes to 2939); the message 2906 goes to 2977 |
| DRAG_LONG.count.on | the same line | The lens of the count during the drag | 0 | none |
| ANSWER.on | src/pages/step1/real/machine.ts, line 89 | The machine's answer to each blow: shake, knock, the flare of the mouth | 0 | none |

To turn all four on for a test: `shredder-switches-on-AFTER-piece.patch`, md5 4d6556e81af2dd94dbe133bb0cf096be, three lines in two files, applies on 91b0dcdf (apply-check EXIT 0). It is not part of the piece and is laid only on the Builder's word.

## WORST FAULT: the switches do not follow by the count alone

MEASURED on a4eee659 + the piece + the acting helper's stack f74f44b8, twin a5177f38 and pose 840a5e81, the cut list as the build makes it (tools/lib/cut-build.mjs), switches on against off:

- The film has 11,331 frames both ways. Every unit keeps its first and last frame; step 1 ends on 3263 both ways. No frame after 3263 moves.
- Events: strips-zip 2867 goes to 2939; resume-received 2906 goes to 2977; button-press 3215 of step 1 is GONE; page-turn stays on 3234. No other event of the 1,783 moves.
- Beat borders: none moves. Lines: none of the 12 moves. Line 3 (line.step1.shredded.0) starts on 2904 both ways; with the switches on 2904 lies inside the last pull (2901 to 2911).
- Seen on frames 3190, 3215, 3234, 3250, 3262 (sheet TW-3): with the switches on he stands under the message and the page turns with no press on Continue.
- Why, read in the code: `const TURN = config.film.units.find((u) => u.id === 'step1')!.seconds - 0.5` (script.ts line 13) and the script drops any move that has no room before TURN. The longer drag pushes the walk to Continue and its press 72 frames later, past TURN.

For the switches to go on whole, two things outside this piece:

1. Step 1 as the film plays it gets 72 frames (1.2 s) more at its END, in its last beat step1.shredded, so that step 1 ends on 3335 and every frame from 3264 on comes 72 later. The script reads the length from `config.film.units`, so a film-only length in src/config.ts (as pinballRest and decisionWait do for their units) should bring the walk and the press back by itself, the press on 3287 and the page turn on 3306. That last sentence is STATED from reading the code, not measured.
2. The start of Line 3 goes from 2904 to 3022 (the Builder's figure). Its sound and its words on screen follow the cut list's line, not my scene.

The sheet critic (9:12 PM MT): TW-3 not taken with the switches on; it bars them until step 1 has its 72 frames and Line 3 its new start.

## What else the switches need, none of it in this piece

- The acting helper's arms.elbow: either the plain twin 2767b1d4, or the fist stack f74f44b8 and then the twin a5177f38. MEASURED: both orders give the same files on 2700, 2740, 2800, 2826, 2833, 2835, 2840, 2870 (0 px). Without either the piece still compiles and the arms bow as before.
- The acting helper's tug pose 840a5e81 (it reads CINE.on from script.ts and does nothing while it is false). Without it he lies flat and grey in the paper tug, 2700 to 2762.
- No sweat rides: the drops are out of the piece and the hook under src/cursor is not laid (the Builder's parking).

## Gates, each with its line

1. `TSC piece at its commit EXIT 0 Thu Dec 3 03:59:35 UTC 2026`
2. Tests, the 45 files of step 1, this scene and the polish. Gate: no new red name against the tip's own list.
   - `EXIT vitest piece (tip a4eee659 + scene files, switches off, sweat out), 45 files 1 Thu Dec 3 03:40:56 UTC 2026`: 4 failed, 297 passed, 33 skipped.
   - `EXIT vitest clean tip a4eee659, 45 files 1 Thu Dec 3 03:42:55 UTC 2026`: 4 failed, 297 passed, 33 skipped.
   - The same four names in both: tests/polish-keys2.test.ts "holds the same events at the same frames in the film as the cut list keeps for step 1"; tests/step1-script.test.ts "hangs strips of paper under the hood from the first bite, never draws one back in, and frames them at the key picture", "keeps the cursor, the hands and the slot well inside the frame all through the tug", "moves straight in to one frame 590 px of page wide left of the field column, stands dead still there from before the first bite to the pile, and moves straight out". NO NEW RED NAME. No test changed.
   - The tests ran on the working files before the commit; the commit's tree is those files (git status clean after it, tsc run again on it).
3. The film, switches off, 20 frames at the draft tier (2440 2492 2552 2700 2766 2780 2795 2800 2812 2826 2835 2850 2870 2890 2900 2910 2930 2960 2990 3030), a fresh worktree of a4eee659 against the piece: `FILES 20 ... TOTAL px differing 0 files with the same md5 20`, `EXIT pxcmp tip against piece, switches off 0 Thu Dec 3 03:53:52 UTC 2026`. md5 of the 20 files in a row, both sets: 65de6e3e8fc80d4ab4c8cd5e83fbceb1.
4. The live site, 36 pictures, one a second (the careers page, step 1 with the shredder, the start of step 2): `EXIT live piece (a4eee659 + scene files, switches off) 0 Thu Dec 3 03:58:31 UTC 2026`, `EXIT live clean tip a4eee659 0 Thu Dec 3 04:13:47 UTC 2026`, `FILES 36 ... TOTAL px differing 0 files with the same md5 36`, `EXIT pxcmp live site, tip against piece, 36 pictures 0 Thu Dec 3 04:13:56 UTC 2026`. md5 of the 36 files in a row, both sets: f8cbf032917227fa6d6a46dff1b7110f. One picture a second is the limit of that proof.
5. `apply-check of the patch on a4eee659 EXIT 0 Thu Dec 3 04:00:27 UTC 2026`

Not run: the full test run (the Builder's word forbids it); any tier above draft.

## Added Thu Dec 3 04:18 UTC 2026 (9:18 PM MT)

- Corrected: the patch is 92,174 bytes (MEASURED with stat; wiring measured the same). The first copy of this note said 92,147, two digits turned. The md5 was right.
- MEASURED on the cut list, in a throwaway tree, with a trial change of src/config.ts that is in no piece, is not behind a key and was taken out again (kept as trial-72-step1-config-TEST-ONLY-v2.diff): the sum with the four switches on, step 1 made 72 frames longer at its end, the border between step1.resume and step1.tug at 22.5 s and the border between step1.tug and step1.shredded at 29.85 s. Result: 11,403 frames; step 1 is 1140 to 3335; every later unit, every later event (0 of them differ) and every later line comes 72 frames later; inside step 1 strips-zip 2939, resume-received 2977, button-press 3287, page-turn 3306; Line 3 starts on 3022. `EXIT cutdump sum on + 72 + borders moved 72 0 Thu Dec  3 04:17:24 UTC 2026`. With the length alone and no border moved Line 3 starts on 2920 (`EXIT cutdump sum on + 72 0 Thu Dec  3 04:16:10 UTC 2026`).
- Not measured: any picture of that state. The beat borders change which beat seven events of step 1 are counted in; whether they change a pixel of the scene is UNKNOWN until frames are drawn.
