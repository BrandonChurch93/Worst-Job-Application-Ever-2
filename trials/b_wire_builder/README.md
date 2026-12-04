# Wiring helper (b_wire_builder): what was in hand at order 677

Saved December 4, 2026, on the lead's order 677 (stop the old fight and the old pinball trials, push all that is held, then clear the disk).
This folder is a record only. Nothing here is laid, seated, merged or approved. It adds files under `trials/` and changes no file of the film or the site.

Base of this branch: `laid-940b6514` (Thursday's laid head, commit 940b6514b1890b1aa1701da498a6c275afa53cc6).

## What lies where

- `notes/lies-with-me.md`: the wiring helper's working notes, newest at the end.
- `notes/j18.log`: every EXIT line of the queued jobs (draws, suites, checks), with its time in UTC.
- `notes/qrun.log`: the queue runner's own log.
- `notes/r10-text-records.tar.gz`: the text records of the work folder (figures, job outputs, lists), one archive.
- `tools/draw-tree/`: the uncommitted draw tools, with the one-frame tool `scratch-frames.mjs` (calls `window.showcase.renderFilmFrame(frame, tier)`).
- `tools/r10/`, `tools/fl/`: compare and count scripts. `tools/queue-done/`, `tools/queue-held/`: the queued job scripts as they ran or were held.
- `settings/`: the film-order settings files (overlays) and cut lists. They are in no commit as `src/film-order.json`; the committed file is the off state.
  - `seven-wait-email-tempo.json`, md5 8c0d9379142c3c94d1e700f8ce512f82: Thursday's settings.
  - `row4-spaced.json`, md5 264080b09a86f6aab70af4fddc912c92: the four-disc settings.
  - `off-j23.json`, md5 d3d5a5d291d5dcd27737020417092f14: the off state.
- `received/`: patches of other helpers that the wiring helper drew with or was sent for its list. They are the other helpers' work, kept here only so that the figures in the notes can be traced.
  - camera, row L2, md5 901d818b6f819582b29549ba6aa62daa.
  - wreck, narrow clock line, md5 3270cd318cbf9e0724ff2597ad10fb18.
  - arena, landing v6, md5 b0b3f0be2714c664e5a669b94dfe3992, and v7, md5 2bcb4831b4753b0d22e3f29e39409501, with their tables.
- `sheets/`: the sheet of played 11670 on the row L2 tree (md5 9913808b798714a80a28ffb0f2362755) and two working look sheets.
- `bundles/wire-commits-not-on-origin.bundle`: the wiring helper's scratch commits that were on no branch of GitHub. Heads inside: scratch/wire-fight e48dac11, scratch/wire-j17 5d9ecfe9, scratch/wire-j20 1f7336a2, scratch/wire-j22 834dad58, scratch/wire-note012 bd97b47a, the detached heads 747012d7 and 14734e0c. scratch/wire-cut-step2 d5e942c9 lies under five of them. Read with `git bundle list-heads`, fetch with `git fetch <file> <ref>`.
- `trees/`: one patch per scratch work tree, its files of `src`, `tests`, `tools`, `content` and its top-level `.mjs` tools against that tree's own head (named in the file name). Many of these trees held a laid sum of committed work, so much of a patch repeats what is in commits; they are kept whole so that nothing uncommitted is lost.
- `MD5SUMS.txt`: the md5 of every file in this folder.

`trials/sheet_critic/` holds the critic's rulings log and its sheet S, sent to the wiring helper because the critic's card forbids it to commit or push.

## Figures that stand (all at draft 960x540, one machine, measured by the wiring helper's draws)

- Thursday's settings drawn by wiring (bd814772 with overlay 8c0d9379): played 11670 is sha256 79dd2933b661c2af4b1fe2c259a840e5efc94eec8dea31f1c1371c95a030fa40 in nine draws with different run-ups; played 12700 is cc735f8ed244c69811eb7516b90ec43cb6f9b859c1026930f46a817ffda9f22f in every run-up tried. No run-up was needed and the order made no difference on these frames.
- The wreck's narrow clock line, with against without, on Thursday's version and on Thursday's version plus row L2: see `notes/lies-with-me.md`, sections pl1 SET 1 and SET 2.
