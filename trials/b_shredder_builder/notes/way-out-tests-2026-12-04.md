# The way out of step 1, single test files, December 4, 2026

Twelve files of the scene, 106 tests, each run with EXIT 1 (MEASURED).

| State | Fail | Clock (UTC) |
| --- | --- | --- |
| 940b6514 as it is | 5 (3 in tests/step1-script.test.ts, 2 in tests/cut-of-build.test.ts) | 08:03:52 |
| the way out laid, every switch off | the same 5, 101 pass | 08:03:09 |
| the four scene switches on, the way out off | 12, the message stands 4.267 s (the 5.4 s rule fails) | 08:05:28 |
| everything on, committed order | 15, 90 pass, 1 skipped; the message stands 5.467 s | 08:04:38 |

The way out adds four failures in the wiring helper's files when it is on: the shutter count, cut/CUTLIST.json frame counts, and two "sets it six times" with the values of ef2a2dda. No test was edited.

Played frames in the order of Preview 55, without and with: step 1 1056 to 3179, then to 3251; Line 3 2820, then 2938; press on Continue 3131, then 3203; page turn 3150, then 3222; film 13,924 frames, then 13,996.
