# G14: two faults at 390 wide (branch agent/g14-narrow, on 45586bdc)

Written 2026-11-30T07:44Z.

## What was wrong (MEASURED on 45586bdc, a local dev build, silent stand-in sound)

- (a) The sound bar's words are drawn as one line that cannot break, in a row laid to the end. Narrower than the line plus the button, the line runs out to the left: ink from x -165.3 at 360 wide, -135.3 at 390, -111.3 at 414.
- (b) The caption panel's widest is 900 page units times the page's scale, while its type is held at 13 px. At 390 wide that is 182.8 px for type that is 2.46 times the scaled size, so "After careful consideration," stood in 2 rows (y 325.3 to 365.9) and lay over the page title and dots of the step rail. A fixed element at left 50% with width auto is also held to half the window.

## Decisions

- (a) src/ui/interface.ts: fitNotice measures the bar's inner width, the gap and the button, and the words' one-line width from the outlines (lineEm in src/ui/glyphs.ts). Where barWordsWrap says they do not fit, the words are drawn again word by word so they wrap inside the bar. It runs when the bar is shown and on the bar's own 250 ms check. Where the line fits (1280, 1920) nothing is drawn again.
- (b) src/ui/said.ts: captionWide makes the widest of the ordinary panel larger by as much as the type is held larger than its scaled size, never past the window less CAPTION.windowEdge. The panel's width is max-content so the half-window limit no longer applies. Where the type is not held (960 wide and up) the number is the one it was. The shout's branch is untouched.
- No number is new: both use CAPTION and the bar's own style values.
- pipeline/change002/shell-shout-row.json made again by its tool because it keeps the sha1 of src/ui/said.ts. Only the sha1 line changed; every measure of the shout is the same.
- New test tests/g14-narrow.test.ts. No test changed or removed.

## Measures after (MEASURED, /tmp/sess/g14.mjs)

- Sound bar words: 360 wide x 16 to 240, 2 rows, y 450.4 to 483.0 inside the bar 443.3 to 491.3; 390: x 16 to 259.4, 2 rows; 414: x 16 to 290.5, 2 rows. Accept where it was (390: x 293.2 to 374).
- "After careful consideration," on step 5: 360: 1 row, x 88.8 to 271.2, y 315.5 to 338.3 (before 2 rows, y 298.0 to 338.3); 390: 1 row, x 103.2 to 286.8, y 342.8 to 365.9 (before 2 rows from y 325.3); 414: 1 row before and after, the same box.
- 1280 wide: the bar's clip and the whole stepped pictures with the panel, before against after: 0 pixels differ. 1920 wide: the bar's clip and the stepped pictures taken with a quiet advance: 0 pixels differ.

## Side effect

Under 960 wide every ordinary phrase now stands as wide as its words up to the window less 16 px, so a long phrase has fewer rows and a wider panel than before.

## Not done

- A spoken line 8 was not caught at 390 on the real clock: the proof draws the phrase with the site's own panel module over the stepped step 5 picture.
- Sound itself is UNKNOWN: this machine has silent stand-in files.

Sheets: proof/session/order-g14-bar.png, proof/session/order-g14-line8.png.
