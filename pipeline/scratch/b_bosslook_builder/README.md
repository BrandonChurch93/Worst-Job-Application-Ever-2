# Scratch of b_bosslook_builder (text only, unread)

Pushed on a side line by order 715. Nothing here is wired, joined or read by the film. Each fact below is MEASURED on the helper's machine unless it says STATED.

## Folders

| Folder | What lies in it |
| --- | --- |
| `tools/` | Draw helpers (`onjoin.sh`, `probe.sh`, `probe2.sh`: lay the uncommitted diff on a local join, draw frames, put the tree back) and sheet scripts (`*.cjs`, `*.mjs`: cut and label drawn frames into one sheet with sharp). Paths inside are the helper machine's. |
| `patches/` | Trial patches that never became a head: lamp, wash, bare, lean, the s8 switch-on probe, one line of `src/boss/tune.ts` from an old context tree. |
| `old-copies/` | Three old copies of kit files as mailed once, kept as text. |
| `logs/` | Gate, suite and count logs as text. |
| `tables/` | `sheets-sha256.txt`: bytes and sha256 of the 43 sheets mailed to the sheet critic (the pictures stay on the helper's disk). |

## The probe recipe of the death row (Dec 4)

`tools/death2.sh` holds the two hand edits of the early sight: the boss's share held at 0 through 53.4, and pillar 7 moved from the keep list to the out list of the row 53.3 to 54.2. `DEATH.strike` was set to true by hand in `kit/machine-states.ts` for the draw and put back.

## Local joins (never pushed, remakeable)

A local join is the wiring helper's join with my two files (`kit/machine-states.ts`, `tests/bosslook-states.test.ts`) taken from one of my heads, made with `git read-tree`, `git update-index --cacheinfo`, `git write-tree`, `git commit-tree`.

| Join | On top of | With |
| --- | --- | --- |
| join6 | wiring's pass 6 join 8f3e2c5f | as it is |
| join7 to join11 | 8f3e2c5f | my heads up to b8fc6624 |
| join12 | wiring's pass 7 join a5f58cf2 | b8fc6624 and the camera's row 07cabcea |
| join13 | a5f58cf2 | b8fc6624 |

## Hash proof of the trial 3 head b570faf5 (switch off)

Ten frames drawn in this order on join13, before and after the edit, md5 the same in both:

| Film | md5, first eight |
| --- | --- |
| 7004 | 9aa64524 |
| 9861 | 8e49c85a |
| 10318 | afb8e791 |
| 12319 | 484a7c9c |
| 12553 | f5c36b87 |
| 12576 | db354133 |
| 12601 | 8ad8afb6 |
| 12776 | 45e840f1 |
| 12832 | aeaed257 |
| 12833 | 65011952 |

A still depends on the frame drawn before it (cause UNKNOWN), so a proof holds only in the same draw order.
