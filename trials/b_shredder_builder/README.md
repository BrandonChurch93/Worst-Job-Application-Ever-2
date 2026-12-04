# trials/b_shredder_builder

Record of the shredder helper's work on Step 1 (the resume, the shredder, the vacuum), saved by Order 677 of December 4, 2026. Nothing here is wired into the site or the film.

## The branch

- The tree of this branch is the piece: commit 91b0dcdf on a4eee659, film only, behind CINE.on, DRAG_LONG.on, DRAG_LONG.count.on and ANSWER.on, all four switched off. It rode Thursday's film switched off inside the join bd814772 as a0ef1f9f.
- A record-only join commit holds the earlier trial lines as parents: agent/c8s-shredder (c73385a2), agent/c8s-shredder-on-wire (731c9613), agent/c8s-shredder-chain (6462c8ce). It changes no file.

## What lies here

- patches/shredder-piece-on-a4eee659.patch (md5 59b796043a1b045cd61fc9b744fd689f): the piece as one patch.
- patches/shredder-switches-on-AFTER-piece.patch (md5 4d6556e81af2dd94dbe133bb0cf096be): turns the four switches on, for trial draws only.
- patches/trial-72-step1-config-TEST-ONLY-v2.diff: the trial of 72 added frames on step 1, measured on the cut list only, never part of a piece.
- patches/uncommitted-step1-only--*.patch: what stood uncommitted in three work trees, src/pages/step1 only. The acting helper's files under src/cursor that were laid in those trees for draws are left out; they are the acting helper's to save.
- patches/ (the rest): older trial patches and mail boxes of the trial lines.
- notes/SHREDDER-PIECE-NOTE.md, notes/OWED-AFTER-THURSDAY.md: the piece note and the list owed after Thursday.
- cut-lists/: cut lists with the switches off, on, and on with the 72 frames and moved borders.
- tools/: sheet, compare and draw helpers used from a scratch folder.
- sheets/: the sheets of the last rounds as sent to the critic and the lead.
- shredder-new-scene-TRIAL-frames-2400-3040-every-2nd-960x540-30fps.mp4 (md5 798764c65bd3c89c54243069e0ca114e): the trial clip of the new scene, silent, switches on, draft tier.

## Known fault

With the four switches on, the press on Continue at film frame 3215 is lost and Line 3 stays on 2904. The way out measured on the cut list: 72 film-only frames at the end of step 1 and the beat borders moved. Not built.
