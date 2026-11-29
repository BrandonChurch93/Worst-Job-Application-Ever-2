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
