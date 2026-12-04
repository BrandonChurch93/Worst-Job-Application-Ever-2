# Camera helper: what was in hand when order 677 stopped the old fight

Saved at 2026-12-04 07:22Z by the camera helper (b_camera_builder). A record only. Nothing here is joined, nothing here is in any film.

## order674: the lens of the machine's fall (row fight-G8)

Every patch sits on Thursday's head bd814772 with the lengths overlay (src/film-order.json md5 8c0d9379, never committed) and touches src/boss/film/shots.ts only (clean md5 f04948a4). One at a time, never one on another.

| file | md5 | what |
| --- | --- | --- |
| order674-camera-row-L2-fade-held-to-the-cut-on-bd814772.patch | 901d818b6f819582b29549ba6aa62daa | the last row: follow lens, hard cut on played 11615 to 11616, still end lens, the fade held to its side of the cut. Taken by the lead as a step. |
| order674-camera-row-L-lowered-end-lens-on-bd814772.patch | 2a7945bfa0908de7ca929a93f8201751 | the same lens without the fade mend (was also named Y7). Replaced by L2. |
| order674-camera-row-Y5-hard-cut-trial.patch | ee677f9d75f6cd08547f28721638ac9f | the end lens 150 high, cut on played 11629 to 11630. Replaced by L. |
| order674-camera-side-lens-Y4-trial.patch | 204de152d8933701d82324d3b12d685b | the side lens. Refused. |

Row L2, measured by probe: the follow moves own 11993 to 12006; from own 12007 to 12096 the eye stands at room (-1325.01, -312.96, 100.23) looking at (-467, -49, 163), picture height 25 degrees, pillar.0 and pillar.3 out. Played frame = own frame less 391 in this row.

What L2 adds to the lens code: a lens may carry a `then` lens that takes over inside the row over its own `over` share (a share under one frame wide is a hard cut); the `out` list of a `then` lens fades with it; the film's fade does not look across such a cut.

Open when it stopped: the word on the cap is half shown on every even played frame 11646 to 11676 through this lens. Not ruled.

- g8-rows-tried.txt: the G8 line of every variant drawn, with the md5 of its shots file.
- scripts: mk3.py writes a shots file from Thursday's with a given G8 line; tolens.py turns an eye and a heading into a lens line; chain*.sh lay the other helpers' trial patches, draw and unlay; slist2.mjs draws a list of film frames at draft; mkS3.py and mkO*.py lay out the sheets.
- probes: vitest files kept as text. Copy one to tests/zz-probe.test.ts, run it alone, remove it.

The sheets (6 to 11) went to the sheet critic by mail and are not in this folder.

## unpushed-camera-branches.bundle

md5 0c4c22398d9ad945d56c3422ba64a398. The commits of six local camera branches that are on no remote:

- agent/c8s-camera at d0174c91, 4 commits not on a remote
- agent/c8s-camera-fightlens at 526b3593, 14 commits not on a remote
- agent/c8s-camera-fighttable at f26cd09d, 2 commits not on a remote
- agent/c8s-camera-slam at de06a6dd, 3 commits not on a remote
- agent/c8s-camera-warning at a2c4c969, 1 commits not on a remote
- agent/c8s-camera-warning-j24 at 46248af2, 12 commits not on a remote

Read with: git bundle verify, then git fetch <the bundle> <branch>. Drafts, none joined.

## draw-tree-diffs

Uncommitted camera edits in two draw trees, as git diff: wwarn (on f26cd09d, with one untracked test kept as text) and the shots.ts part of wa9 (on 4d6cd530). Drafts.
