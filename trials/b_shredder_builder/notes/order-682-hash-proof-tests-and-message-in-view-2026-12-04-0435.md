# Order 682: the hash proof, the tests, and the message in view under NEAR

Written Fri Dec  4 11:34:31 UTC 2026 (4:34 AM Mountain Time, December 4, 2026). Trial tree: join 940b6514 with the patch of commit 1e8aee8e (patches/whole-trial-tree-hold-near-wind-up-on-940b6514.patch, md5 739d1a5e7629b06009c04adda34709db). Nothing here is in any film.

## 1. Switch off equals Thursday's frames, by hash (MEASURED)

Three frames, 960 by 540, draft tier, md5 of the picture file, first twelve signs:

| Frame | Trial tree, every switch of mine off | Join 940b6514, clean | Join bd814772, clean |
| --- | --- | --- | --- |
| 3100 | 9f5c09ae35c8 | 9f5c09ae35c8 | 9f5c09ae35c8 |
| 3131 | cf02ef130fce | cf02ef130fce | cf02ef130fce |
| 3162 | afa3d0758019 | afa3d0758019 | afa3d0758019 |

EXIT lines: clean 940b6514 EXIT 0 at 11:21:41 UTC; clean bd814772 EXIT 0 at 11:22:08 UTC; trial tree switched off EXIT 0 at 11:22:38 UTC. With the switches on, 3100 is another picture (md5 begins 70e508cef16a).

What "Thursday's frames" was taken to mean: the join bd814772 drawn with the film order of the tree wjae-slice as it lies now (Step 2 cut, the light opening, one Email field, the beat borders of the shredder on with the tug to 28.65). That file differs from the copy saved as Thursday's (wjae-slice-film-order-THURSDAY-8c0d9379.json) in the step row (4 and spaced now, 5 and left then); the three frames were not drawn with the saved copy.

Switches of mine set off for the proof: CINE.on, DRAG_LONG.on, DRAG_LONG.count.on, AFTER_NEAR.on and AFTER_WIND.on in src/pages/step1/resume/script.ts; ANSWER.on in src/pages/step1/real/machine.ts; step1Long.on in src/film-order.json; the beat borders back to 28.65.

## 2. The twelve single test files, 65 tests (MEASURED)

| State | Fail | Pass | EXIT line |
| --- | --- | --- | --- |
| Clean 940b6514, its own film order | 5 | 60 | EXIT 1, 10:57:09 UTC |
| Clean 940b6514, Thursday's film order copied in | 11 | 54 | EXIT 1, 11:25:44 UTC |
| Trial tree, every switch of mine off, Thursday's film order | 11 | 54 | EXIT 1, 11:26:39 UTC |
| Trial tree, every switch on (NEAR and WIND-UP in) | 14 | 51 | EXIT 1, 11:24:32 UTC |

The second and third rows fail the same eleven tests with the same messages (the failure lines of both logs have one md5, 4d5d76e1).

Why the nine more fail, one line each. Six fail by Thursday's film order alone, with no code of mine (MEASURED: they fail on the clean tree once that file is copied in). Which key of the film order does it is my reading of each failure message; no run singled a key out:

1. c8s-step1-pile, "draws no held key": a key carries 8 numbers where the test names 6; the one Email field of the film order.
2. c8s-step1-tug-poses, "pose for pose": the sum of the poses is not the named one; the beat borders move the tug (and my longer tug moves it again when on).
3. c8s-vacuum-cut, "leaves over the frames": the pinball unit starts on frame 3180 where the test names 4758; Step 2 is cut and the opening is the light one.
4. step1-script, "the frame of the approved image, now at 7.4": the arrow moves at 410 where the test allows 60; the typing script of the one Email field.
5. step1-script, "hands every maker its numbers": key lengths 6, 8 and 7 where the test names 6; the one Email field.
6. step1-script, "empties the form a field at a time": two states seen where the test names three; one field, not two.

Three fail by my trial code:

7. c8s-step1-strips-real-time, "show on the very frame": the arrow is in the cutters for 140 frames where the test names 32; the longer drag (DRAG_LONG).
8. c8s-step1-strips-real-time, "come out from the lip": the middle of a strip moves 39.3 pixels in a frame where the test allows 8; the longer drag.
9. c8s-step1-tug-seconds, "is dragged to the mouth in every second": the drag is 552 steps where the test names 265; the longer drag.

Three more fail on the clean tree already and fail for another reason in the trial, by my lens (CINE): step1-script "keeps the cursor, the hands and the slot well inside the frame", "hangs strips of paper under the hood" and "moves straight in to one frame 590 px". The two of cut-of-build fail in every state (the committed cut list is not the list the build gives).

No test was changed. b-resume passes in every state; the message stands 5.467 s on the page.

## 3. NEAR: the message in view, measured on the pictures

Pictures at 960 by 540, draft tier, NEAR and WIND-UP on; every frame drawn at the borders (3096 to 3134, 3204 to 3224, 2891 to 2895), every second frame between. Tool: tools/msgmeasure2.py (dark pixels of the words inside the glass panel).

| What | Frames | Count | Seconds |
| --- | --- | --- | --- |
| The message on the page before the turn | 2894 to 3221 | 328 | 5.467 |
| Whole inside the picture | 2894 to 3113 | 220 | 3.667 |
| Cut by the left edge (from 3117 by the top edge too) | 3114 to 3127 | 14 | 0.233 |
| Out of the picture | 3128 to 3209 | 82 | 1.367 |
| Cut by the left edge, coming back | 3210 to 3213 | 4 | 0.067 |
| Whole again before the turn (3222) | 3214 to 3221 | 8 | 0.133 |

The figure computed from the script before was 3.68 s whole (2893 to 3113); measured it is 3.667 s, one frame less at the start (2893 still shows the lines before the message).

How sharp the words are, as the count of strongly dark pixels against the count while the lens stands (7,164 near, 1,684 at home): 92 percent on 3090, 84 on 3092, 64 on 3100, 36 on 3113; coming back 38 percent on 3219, 71 on 3220, 94 on 3221. So the words are whole and at 90 percent or more of their standing darkness on 2894 to about 3091 (even frames only measured there) and on 3221. Whether the softening is the draft tier's two samples a frame or would stay at the final tier is UNKNOWN.

Continue comes into the picture at the right edge on 3140 and is whole in it from 3154.

## 4. Sheets and the strip

sheets/sheetNR-1.png (the way to Continue), sheets/sheetNR-2.png (the press in the nearer view), sheets/sheetWU-1.png (the wind-up, switch on against off), near-and-wind-up-TRIAL-frames-2880-3232-every-2nd-960x540-30fps.mp4 (177 frames, 30 a second, the frame number under the picture).
