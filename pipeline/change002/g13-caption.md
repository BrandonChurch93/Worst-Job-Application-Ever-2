# G13: the caption's place on the careers page

Written 2026-11-29T21:35Z by the shell helper. Branch agent/g13-caption from the trial at 35bf4ba5. This note stands alone on this branch because shell.md here lacks notes 30 and 31 of agent/b-shell-row-lane.

## What changed

- src/pages/marketing/index.ts: the caption's lower edge is captionLow('marketing') = CAPTION.low = 1044 of 1080 at every scroll, the place the film's kept list already gives the page. CAPTION_AIR, the last heading's box and the min() rule are gone. Nothing else used CAPTION_AIR.
- Correction to note 31: the rise at the foot and CAPTION_AIR were my own (2cb0a440, "Careers caption rides above the last heading at the foot"). Note 31 called their author unknown. That was wrong.

## Decision

The order expected a lower edge near 1016 by the band at the page's top. By the measures one fixed place cannot hold both points 2 and 3:

- Top, 1920x1080, in the widest panel's x range 766 to 1154: the awards' small lines end at y 936; the quotes strip's ground begins at y 1009; its words are y 1036 to 1053. A panel of one row is 62 px high. Equal air between the small lines and the strip's words gives 955 to 1017.
- Foot: the closing button ends at y 931; the small line under it is y 953 to 967; the footer's hairline is y 990; the footer's words are y 1015 to 1063, the left ones end at x 747, the right ones begin at x 1401. Twelve px clear of the small line needs a panel top of 980 or lower, so a lower edge of 1042 or more. At 1017 the panel would lie over the small line.
- From 1042 on the panel lies over the strip's words at the top (they begin at 1036).

Built as the proposal: 1044, which is the film's present place, so the film's list, its frames and tests/film-captions-place stay as they are. It is not the 1016 the order expected. The branch waits for the Builder's word.

## Measures at 1044 (panel y 982 to 1044 at 1920, 491 to 522 at 960)

| where | words above | words below | words under the panel |
| --- | --- | --- | --- |
| 1920 top | 45 px | 0 px | strip's words, rows 1036 to 1043 of 1036 to 1053 |
| 1920 halfway | 65 px | none | none (the table's ground) |
| 1920 foot | 14 px (small line under the button) | none | none; the footer's hairline at y 990 runs under the panel |
| 960 top | 23 px | 0 px | rows 518 to 521 |
| 960 halfway | 33 px | none | none |
| 960 foot | 7 px | none | none |

- Foot, longest phrase of line 1 ("They must have forgotten", panel x 766.5 to 1153.4): 17.7 px right of the footer's left words by the layout (footer-tagline ends at 748.8), 246 px left of the right ones (footer-credit begins at 1399.3). Line 9's longest ("the next application.", 799.8 to 1120.2): 51 px and 279 px.
- The closing button ends 51 px above the panel.
- Not pictured: in the state after the rejection the footer's left block is the closing line (footer-closing, box x 289 to 1027.5, y 1047 to 1077 at the foot by the layout). The panel's lower edge is 3 px above that box.

## Tests

- tests/marketing.test.ts and tests/b-shell-chrome.test.ts: the pinned { header: 0, caption: 980 } is now captionLow('marketing').
- tests/b-shell-row-lane.test.ts, "the caption at the foot of the careers page": rewritten. It pinned 980 and the rise above the last heading. It now pins one place at every scroll, 12 px clear under the button and the line under it at the foot, inside the screen, and the widest kept careers caption 12 px clear of the footer's words left and right. CLEAR = 12 lives there, named.
- New tests/g13-caption-place.test.ts.

## Proof

- proof/session/order-g13-tiles.png: before above, after below, six tiles each, plus the film's line 1 and line 9 at 1920.
- proof/session/order-g13-detail.png: real-size crops.
- g13-caption-pictures.mjs and g13-caption-measure.py made them.

## G13b, written 2026-11-29T22:08Z: two places (the Builder's ruling on the note above)

- Rule, in src/ui/said.ts: CAREERS_TOP = { low: 1017, topScroll: 19 } and careersCaptionLow(scroll). A phrase that begins while the page is scrolled 19 page px or less lies at lower edge 1017, any other at 1044. The scroll is in page px, so it is 9.5 px of a window 960 wide; nothing is scaled in code.
- Held: the panel (makeCaption) does not ease to or from 1017 while words are up; it takes the new place when the next phrase begins. The ease between other places (step 1's keyboard, step 4) is as it was.
- The page names the place by its scroll at every step (src/pages/marketing/index.ts chrome()).
- Film: pipeline/change002/shell-film-captions.mjs gives each phrase of line 1 the place of the film's own scroll at its first frame and writes that scroll into the list. Both lists were made again with --no-holes and the holes record of the lists before was carried over unchanged (the hole frames are on the boss page, 8518 to 8797, and none was found there before); only the eight phrases of line 1 differ from the lists before.

| phrase | first frame | film scroll | lower edge |
| --- | --- | --- | --- |
| line 1, 0 "Ahh." | 8 | 0 | 1017 |
| line 1, 1 "Here we have" | 70 | 0 | 1017 |
| line 1, 2 "another job applicant." | 97 | 0 | 1017 |
| line 1, 3 "Desperately hoping" | 170 | 0 (329.9 at its last frame 229) | 1017 |
| line 1, 4 "to pay their rent." | 230 | 339.3 | 1044 |
| line 1, 5 "Poor fool." | 280 | 807.3 | 1044 |
| line 1, 6 "They must have forgotten" | 337 | 985.5 | 1044 |
| line 1, 7 "it is 2026." | 394 | 1055.6 | 1044 |
| line 9, 0 "On to" | 11146 | the decision page is on screen | 1044 |
| line 9, 1 "the next application." | 11168 | the page is in its turn | 1044 |

## Decision against the letter of point 2 of G13b

Line 9 keeps 1044, as the film has it now. At frame 11146 the page on screen is the decision page, and its Accept Rejection button is at rows 904 to 994 in the panel's x range. At 1017 the panel (955 to 1017) would cover the button's lower 40 rows with its words; at 1044 it covers its lower 13 rows and the link under it, as now. At 11168 the page is in its turn. The careers page does not stand at its top under either phrase.

## Measures (1920x1080 unless said)

- Film line 1, phrases 0 to 3 at 1017: 19 px of free rows above (awards' small lines) and 19 below (strip's words), no words under the panel.
- Live top: panel 955 to 1017, 18 above, 19 below, none under. At 960: 477 to 508.5, 9 and 10.
- Live halfway and foot: 982 to 1044 as in the note above (65 above halfway; 14 above at the foot).

## Tests

- tests/film-captions-place.test.ts (changed with the Builder's leave): a kept careers phrase of line 1 carries its scroll and its place is careersCaptionLow of it; every other line as before.
- tests/g13-caption-place.test.ts rewritten: the two places, the place by the scroll at every live step, the hold while a phrase stands, the film's scroll against the kept lists.
- tests/marketing.test.ts, tests/b-shell-chrome.test.ts, tests/b-shell-row-lane.test.ts: the careers place is careersCaptionLow of the scroll.
- pipeline/change002/shell-shout-row.json: made again, because it carries the sum of src/ui/said.ts; only the sum changed.

## Not done

- No picture of the foot in the rejected state: the page was reached at ?step=5 but the press of Accept Rejection was not made within 90 s by the script (it looked for a button of that name in the document and found none). By the layout the closing line's box begins 3 px under the panel's lower edge; its words were not measured.
- Point 4 is not settled by a test: the test written for it (a film line spoken through makeSound with a stand-in clock) reached no call of the panel, so it proved nothing and was not kept. From the code: the site's film mode tells the panel captionAt ?? CAPTION.lowOn[page] when a line is spoken (src/audio/index.ts, speak), captionAt is set only by the live page() and is not cleared when the mode changes. So the site's film mode does not know the film's scroll and would lay line 1's first four phrases at 1044 where the exported film now has 1017, or at the last live place.
- I ran pkill on chromium once at 21:46Z to stop my own list job. If another helper's browser job died then, that was the cause.

## ORDER G13c (22:22Z, 29 Nov 2026)

Point 4, built on 9593e3d4. The site's film mode now tells the panel its place at every film picture, from the film's own scroll.
- src/audio/index.ts: line 9 (the import takes careersCaptionLow), lines 38 to 40 (filmPage in the interface, with its two lines of comment), lines 1010 to 1013 (filmPage itself: on a unit of the careers page the place is careersCaptionLow(scroll), on any other unit the place of the page; a place left by a live visit is dropped).
- src/main.ts: line 278, in filmPicture(), sound?.filmPage(unit, f.frame.scroll). The tick is not touched.
- The name is filmPage because a number named filmAt already lives in that function.
- New test tests/g13-site-film-caption.test.ts (3 tests): the real makeSound and makeCaption with a stand-in clock and document, the film Stage of the marketing unit, line 1 spoken by beat('marketing.stroll', 'film'); the eight places are compared with pipeline/change002/shell-film-captions.json. MEASURED there: phrases begin at frames 8, 70, 98, 171, 230, 281, 337, 395 with places 1017, 1017, 1017, 1017, 1044, 1044, 1044, 1044 (the kept list: 8, 70, 97, 170, 230, 280, 337, 394, same places). Four phrases begin one frame later on the site than in the list; the places are the same.
- Why the G13b try failed: the index of that test did not make the sound ready (the pack did not load), so no line was spoken. The index of the new test holds the room tone and line 1 only.

Point 3, the rejected foot. Script pipeline/change002/g13c-foot.mjs (stepped clock, liveRun.advance in steps of 0.5 s or less).
- Accept Rejection is not a button of the document: it is drawn in the picture. A search of the document for 200 s of page time found none, and the page pressed itself at 27.5 s. The script presses with a real mouse at (945, 949) of 1920; the stage began to turn at 8.5 s and the careers page was back at 9.5 s with finished true, at both sizes.
- The stepped site makes no sound object (src/main.ts line 190), so no caption can stand there. The panel in the two pictures is the film's own overlay of "the next application." (out/work/captions/051-decision.reset.0-1.png) laid on the stepped picture, at half size for 960.
- MEASURED at 1920, scroll 4286: small line ink rows 952 to 967; panel rows 982 to 1043 (14 free rows above); footer rule at row 990 under the panel; no word under the panel; closing line first row ink 1047 to 1063, columns 289 to 1026 (3 free rows under the panel: 1044 to 1046); its second row ink 1070 to 1079, the last row of the screen. The overlay's shadow changes a pixel of the closing line by 21 of 255 at most.
- MEASURED at 960: small line ink ends row 483; panel rows 491 to 521 (7 free rows above); rule at row 495; closing line ink from row 523 (1 free row under).

Point 5, frame 11146 as it is. No change made. In columns 892 to 1027 and rows 60 to 1044, the rows where every pixel is bare ground (mean of the three channels 190 or more, spread 14 or less): 60 to 79, 81 to 83, 111 to 159, 169 to 293, 877 to 892, 1020 to 1024, 1026 to 1033 (runs of two rows or more; 226 rows). The one run as tall as the panel (62 rows) is 169 to 293. Between them: the shadow of the first step dot (84 to 110), the header rule (160 to 168), the letter, the metrics panel and the stamp (294 to 876), the button and its shadow (893 to 1019), the link under it (from 1034).

Sheet: pipeline/change002/proof/session/order-g13c.png (1200 x 944).

## ORDER G13d, a report only (22:48Z, 29 Nov 2026)

Nothing built. No file under src/, tests/, content/ or config/ changed. The measures below were made with a scratch test and three trial patches in a second worktree, both removed.

What the frames are (film Stage of the decision unit, stepped frame by frame; unit starts at frame 10437):
- to 11098 the arrow walks to the button; 11099 to 11116 it stands over it.
- 11117 the press (event button-press at 11.3333 s of the unit).
- 11118 to 11122 the give: the arrow's tip sinks from 18 to 12.
- 11123 to 11144 the wait, 22 frames, nothing moves.
- event page-turn at 11.7875 s, which is frame 11144.25. 11145 is the first frame with a turned slab (0.7 degrees back); it leans back to 11147 and swings from 11148: 2.0 degrees at 11150, 10.3 at 11156, 25.6 at 11162, 45.7 at 11167, 50.7 at 11168, 88.1 at 11174. The careers page arrives 11175 to 11193.
- So "On to" (11146 to 11167) stands on frames 2 to 23 of the 30 of the leaving half of the turn.
- Line 8's sound runs 179.3833 s to 185.4323 s: it starts in frame 10763 and ends in frame 11125. Line 9's sound starts at 185.7375 s, in frame 11144, on the step of the page-turn event. The gap is 0.305 s.
- Under the panel's box (stills): button orange 22 percent of the box at 11146, 16 at 11150, 3 at 11154, none from 11158; the link is under it to 11158; at 11162 the box is 82 percent dark room; at 11167 and 11168 all of it.

Trial patches (scratch worktree, vitest):
- (a) press 22 frames sooner in src/pages/step5/timeline.ts alone: the turn does not move, because the page holds to the end of line 8 and the gap (holdAfterPress, index.ts line 140). 22 files run, 7 tests failed in 4 files: decision-acting 3, decision-view 2, step5 1, polish-turn2 1.
- (b) content/narration.json decision.reset at 0.02735 to 0.141933: 38 files run, 1 test failed (film-captions-place, the kept lists until they are remade), 543 passed.
- (c) the film's hold after the press shorter by 18 frames (turn on frame 11126): 22 files run, 2 tests failed (decision-acting 1, step5 1).

Sheet: pipeline/change002/proof/session/order-g13d.png (1360 x 802).
