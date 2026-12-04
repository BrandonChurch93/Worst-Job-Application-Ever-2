# Wiring table, first form

Written by the wiring helper on Wednesday December 2. For the Builder and the preview helper only: it holds film lengths.
This is the planning state, not the final word. The Builder names what is ON with the join at 7:00 PM MT.
Labels: MEASURED (by a run of mine), STATED (by a helper or the Builder), UNKNOWN.

## 1. Where the next join stands

| What | Id | State |
|---|---|---|
| Ruler, join 15 | cb4be3a6 | on origin (agent/c8-block-5) |
| Draft join on origin | 7b4c3150 | on origin (agent/c8s-wire-draft-notgreen), DRAFT, NOT GREEN |
| My local tip | efccfe7c | local only; 36 commits on 7b4c3150; last full suite was on its grandparent 3f167fa2 without the last commit; NOT READY |
| My side branch for the next join | fc84fe1b | local only; efccfe7c plus the thirteen commits of section 3; no suite; NOT READY |

No join id for Thursday exists yet. It follows at each cut-off: pinball Wed 10:00 PM, pages Thu 0:30 AM, boss Thu 2:00 AM MT.

## 2. In my local tip already (the fight's commits are in the draft join on origin; every other row is local only)

| Helper | Commits | What |
|---|---|---|
| Fight | 18df5997 to 6cc68842 (in the draft join on origin) | the long fight on the bars of the track, behind fightLong |
| Shredder | e4be228c, 1aea3441, 50d91847, 28d435e0, 982c7aef, 061e5dda, 654a9af3, bcad98f5, 0eca7711, b50ac5ca, abf03cc2, 8fda7c4a, c496f3ee, bc1efe18, bb03de62 | the shredder machine and the Step 1 film of change note 012 and 013 |
| Vacuum (pinball page) | 7220254a, 30f3277c, 2da7ceae, 39791f3a, 72792748 | the vacuum's shorter fight, behind vacuumCut |
| Pinball | 84cfb24e, ef2a2dda | the rest on the result card behind its switch; a contact tap for the sound list |
| Opening | 95cbcbb7, a1483f5f | the trial stand, way E, off |
| Wiring | 094b0156, fefb433b, 34506844, 6c37a43e, b2e37ef3, 06a09756, 30c5cb9c, d9b08a9e, 15289e92, 0be0bd31, 3f167fa2, efccfe7c | the film clock with the lengths on, test switches for note 012, the arrow from one sample (off), the fight's pairs, the gated lens clock |

## 3. Laid on the side branch for the next join, on the Builder's word of 9:05 AM MT

| Helper | Commit of the helper | On my side branch | Who took it (STATED by the sky helper from its notes; the mails' clock times UNKNOWN) |
|---|---|---|---|
| Sky | 5eeecc4a | a04eb18d | the Builder: "it stands as a step" (note 04:07Z); the critic on sheet t13 |
| Sky | 054adaa6 | e1611833 | pushed on the Builder's go by id (note 04:41Z); the critic's word UNKNOWN |
| Sky | ecd93e86 | 837582cd | the Builder's go to the boss helper; the critic's "taken at draft" STATED by the boss helper only (note 05:11Z) |
| Sky | 8bd17295 | 22ef551e | the critic on sheet t20, taken as a step at draft; the Builder: yes (note 05:12Z) |
| Sky | d8eea1ac | aa9abbb7 | the Builder's own ruling; the critic on sheet t20 (note 05:13Z) |
| Sky | b8d8ccf8 | 8d8652f3 | the Builder: "taken at draft for this one change"; the critic's word on way 1 UNKNOWN |
| Sky | bf45e6b2 | 3e9d843e | the Builder: yes (note 06:29Z); one test line, no picture changes |
| Sky | arrow-smoke-day-colour.patch (sha256 045a76dd) | 7bc9a0d3 | the Builder, 8:45 AM MT |
| Effects | one file of d9bf0a2f, src/table/real/lights/pinfx.ts (patch sha256 95818584) | a4a48a61 | the Builder, 8:25 AM MT; the branch itself is not joined (ea302538 stays out) |
| Sky | e480c44f, the mend of the order fault (patch sha256 f18c2d1a) | 8aade490 | the Builder, 10:00 AM MT: "the first thing the next join carries"; the sky's suite on it 27 failed, 3488 passed (STATED) |
| Sky | 0cf91e3c, the far ground hidden before the arena comes (patch sha256 208dbcec) | 4d69064a | the Builder, about 10:33 AM MT |
| Shredder | 27f44b07, the strips gather in 0.32 s | 0b35032f | the Builder, about 10:33 AM MT: may enter the next join |
| Shredder | 928bf136, its trial switch (CINE.on), OFF | fc84fe1b | the Builder, about 10:33 AM MT: with the switch off |

Out by ruling: the sky's 9d78fd1f (MEASURED: not among the seven, not in the history of bf45e6b2); the effects' ea302538.
The sky's 054adaa6, b8d8ccf8 and ecd93e86 stay on the side branch and enter no join until the critic's line is there (the Builder, about 10:33 AM MT).
MEASURED on the side branch as it stood with the sky's mend (8aade490), before the last three rows: tsc EXIT 0; the helpers' four test files 59 passed; 10250, 10310 and 10370 against my tip, lengths off: 0 px on the whole frame; 13534, 13594 and 13654 as played with the four lengths on: 0 px on the whole frame. So the sky's and the effects' commits change nothing on the walk.
Item 8, MEASURED on the same tree, twelve frames of 7601 to 7700 drawn in a fresh session in ascending order, 960 by 540 draft: whole-frame means (R, G, B) 7601 (209.0, 205.5, 199.7), 7644 (209.1, 205.7, 199.9), 7700 (92.6, 89.7, 94.2); the sky helper's fresh sheet z28 at 1920 by 1080 (STATED): (208.8, 205.3, 199.5), (208.9, 205.5, 199.7), (92.7, 89.7, 94.2). They agree within 0.2 of a level. The sky's taken sheet of these frames is lost (STATED by the sky helper), so the comparison is with its fresh draw, not with a taken sheet.
Owed on this branch before it is a join: the same checks on the last three rows, a full suite, and the fight helper's mend of section 5.

## 4. In scratch copies only, waiting

| Helper | What | Waits on |
|---|---|---|
| Boss | boss-blow-clock-v2-on-7b4c3150.patch (md5 c116ba94); the boss holds it as 6a91bab6 on its local branch (STATED) | counted by me (MEASURED): walk, lengths off, 0 streaks on the 30 even frames 10070 to 10128; lengths on, its own sparks gone; the five gate frames "as meant" (STATED by the boss helper, 10:13 AM MT). Waits on the Builder's word |
| Wreck | three patches: boxes (9e1774aa), pairs (29946c09), walk (e98ae8c6) | the Builder's ruling on the pit line with lengths on, the 71 px in the button's box with lengths on, the boxes patch with lengths off |
| Arena | seen-pools 140dc77b | taken at draft; waits on tests/k-fight-shots.test.ts line 52 and the wreck's pit line |
| Camera | the fight lens, 5a7dae0f and 4d6cd530 (local on its branch) | the Builder's word; not in my tree |
| Camera, boss, fight | the slam, whole, from my slam tree | the Builder's view of the slam sheet through trial 10 |
| Boss | boss-answers-whole-on-de41714c.patch | the Builder holds it |
| Email | the one-sample patch (sha256 0e5997e9) | no answer from the email helper, UNKNOWN |
| Wiring | the river patch | 0 px in the boxes |
| Shredder | a longer drag, up to 72 frames, behind a switch of its own | asked for only after the critic has taken its plan; OFF |
| Acting | its item 7 hunks in src/cursor/model/effects.ts | its patch already carries the sky's two smoke lines; it cuts its hunks again on my next join (STATED by the acting helper) |
| Pinball | the speed trial | not in any join; when it enters, one table old to new goes to all |

On origin and not in my tip, state UNKNOWN to me: five older commits of agent/c8s-pinball (d4e32953, f7b6173a, a30c45c3, f6e716b9, 777f77e5); agent/c8s-camera-arrowat fb655c61.

## 5. Faults open on the tip

The Builder's bound (10:00 and about 10:33 AM MT): with the lengths off, on 10070 to 10436 (the walk, the landing and the press, to the scene's last frame) the arrow, the camera and every time are as cb4be3a6; the button's box and its ring 0 px; the words' box 0 px over 1 level; the flying pieces of the page too, until the owner of a difference is named and the Builder has taken it on a sheet. No join carries a tree that differs there.

- THE FIGHT SHOWS AFTER ITS ROOM WITH THE LENGTH OFF (owner: the fight helper; it says so, 10:18 AM MT). MEASURED: with the length off the fight's readers by file frame still answer for the long score from ARMS (9667) on. Seen as: sparks on 9668 to 9715, a hit on 9954, a big hit on 10068 to 10071, the star up right of "Click to submit" on 10411 to 10413; and the arena is told the arrow stands where the fight's figure would be on every frame to 10436, so the lava's light beside the arrow stands in the wrong place (the button a shade brighter on 10110 to 10118, 344 px at 8 levels on 10114). The tip alone against the ruler: 159,621 px on 10411; words' box 5,301 to 10,043 px at 8 levels on seven frames of 10078 to 10150. The fight helper's mend (its file-frame readers give nothing from ARMS on) is promised for about 12:00 noon MT (STATED). NO JOIN CARRIES THE TIP BEFORE IT. Whether the mend alone brings 10070 to 10436 to 0 px is being measured in a scratch trial.
- Sparks over the Submit button on the walk, 10080 to 10108, lengths off (owner: the boss helper, layer blow-sparks): mended by its patch v2 (0 streaks on the 30 even frames, MEASURED); not laid before the Builder has viewed the gate sheet.
- With the lengths ON, in the button's box on the walk: grey pieces of the wounds layer right of the button stand a few px off from the ruler (up to 11 streaks at 24 levels on one frame). Owner: the wreck's and arena's pieces; the Builder holds the ruling (the 71 px).
- tests/k-fight-shots.test.ts line 52: red in the slam tree, untouched.
- The wreck's pit line: red with lengths on.
- tests/polish-keys2.test.ts, "holds the same events at the same frames in the film as the cut list keeps for step 1": red (298 played for 297 kept on my tip). MEASURED: one more footstep of the arrow in the resume part of Step 1 (21 for 20) since the shredder's slower walk; the cut list file is from the thirteenth join. Mine: the cut list is made again at the join.
- THE ORDER FAULT (the sky helper, 9:43 AM MT, STATED): a page frame of 7279 to 7644 drawn in one session after a dark or beam frame of the boss scene comes out wrong; the film's own order is 0 px. The sky's two mends are on the side branch (section 3). RULE FOR THE DRAW all the same (the Builder): Thursday's pieces are each drawn in a fresh session in ascending order; until the mends are in a join every still of 7279 to 7644 is drawn in a fresh session or in ascending order; no slice runs from the dark into a page by day without a fresh session.

## 6. The planning state and its frames

Switches: fightLong, verifyRest, powerUp, vacuumCut ON; Step 2 out (cutStep2); the opening of Draft 2 (opening "light"); the shredder's longer drag OFF; every other film-only switch as it stands in src/film-order.json (roundOne off, beatBorders off, pinballSlow off, seamArrow off, stepRow 5, openingStand "past").

All frames at 60 a second, counted from 0. MEASURED on my tip's files.

| State | Film | Marketing | Step 1 | Step 2 | Pinball | Boss scene, first to last | Decision |
|---|---|---|---|---|---|---|---|
| All off (as cb4be3a6) | 11,331 | 0 to 1139 | 1140 to 3263 | 3264 to 4757 | 4758 to 7277 | 7278 to 10436 | 10437 to 11330 |
| The four ON only, Step 2 in, old opening | 14,615 | 0 to 1139 | 1140 to 3263 | 3264 to 4757 | 4758 to 7079 | 7080 to 13720 | 13721 to 14614 |
| **PLANNING ROW** (the Builder, 9:48 AM MT): the four ON, Step 2 out, Draft 2 opening, item 7 in: the pinball's rest of 13.65 s (pinballRest.view "near") | 13,856 | 0 to 1055 | 1056 to 3179 | out | 3180 to 6320 | 6321 to 12961 | 12962 to 13855 |
| Only if item 7's switch goes off (rest "straight", as the file stands today) | 13,037 | 0 to 1055 | 1056 to 3179 | out | 3180 to 5501 | 5502 to 12142 | 12143 to 13036 |

The commits of section 3 change no unit length: none touches the config's film units or my film-order file (MEASURED by their diffs). Step 2 is NOT out in the 14,615. The planning row is the one to plan on. These are figures for planning only: the config and film.maxSeconds stay untouched (the Builder, 9:48 AM MT). In my film-order file pinballRest.view stands at "straight" today; the planning row is MEASURED with it set to "near" in a scratch copy.

## 7. From a frame of the file to a frame as played, inside the boss scene

The file's frames are those of cb4be3a6 (the boss scene 7278 to 10436). With the four lengths on, a frame of the file is played this many frames after the scene's first frame; add the first frame of the row of section 6.

| Cue | Frame of the file | Frames after the scene's first, lengths off | Frames after the scene's first, lengths on |
|---|---|---|---|
| The scene's first frame | 7278 | 0 | 0 |
| ROUND2 (the long fight begins) | 8868 | 1,590 | 2,156 |
| ARMS (the first frame after the fight) | 9667 | 2,389 | 5,871 |
| FIRE | 9838 | 2,560 | 6,042 |
| GONE | 10046 | 2,768 | 6,250 |
| WALK | 10070 | 2,792 | 6,274 |
| PRESS | 10370 | 3,092 | 6,574 |
| The scene's last frame | 10436 | 3,158 | 6,640 |

Inside the fight (file 8868 to 9666) the file's frames are held and stretched, so no one number turns one into the other there; from ARMS on, a played frame is the file's frame plus 3,482 inside the scene.
The 13 beats of the power-up are a stand-in figure, STATED. Line 1's 7.80 s take is a stand-in for timing only.
