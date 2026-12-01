# Shots

Made by `npm run cut` from the film camera of each page (`page.camera('film', time)`), and `home` where a page has none. Do not edit by hand.

- Camera: `home` is the page straight on, filling the frame. A name from `cameras` is given when the film camera sits exactly on it, `film` when it is somewhere of its own.
- Move: holds, shakes (it moves a little and comes back), follows (the centre of the framing travels), pushes in (the framing gets narrower), eases out (it gets wider), cuts (the framing jumps between two frames of the same page).
- Framing: the part of the page the frame shows, in page pixels, as x and y of its top left corner and its width by its height, at the height the camera looks at. For a camera that is not straight on: the four corners of the frame on that floor, top left, top right, bottom right, bottom left.
- Lens, for the pinball shots: the vertical field of view, and the focal length that gives the same horizontal view on a 36 mm wide frame. Focus: the distance in page pixels from the camera to what is sharp, the camera's own when it states one, and else its distance to the point it looks at.

## marketing

Frames 0 to 1139.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end |
| --- | --- | --- | --- | --- | --- |
| `marketing.stroll` | 0 to 179 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `marketing.perks` | 180 to 419 | `home` | follows | x 0, y 0, 1920 by 1080 | x 0, y 1243.4, 1920 by 1080 |
| `marketing.ticker` | 420 to 986 | `home` | follows | x 0, y 1252.8, 1920 by 1080 | x 0, y 4286, 1920 by 1080 |
| `marketing.apply` | 987 to 1139 | `home` | holds | x 0, y 4286, 1920 by 1080 | x 0, y 4286, 1920 by 1080 |

## step1

Frames 1140 to 3263.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end |
| --- | --- | --- | --- | --- | --- |
| `step1.keyboard` | 1140 to 1259 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step1.firstName` | 1260 to 1739 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step1.email` | 1740 to 2213 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step1.resume` | 2214 to 2423 | `home`, then `film` | follows, pushes in | x 0, y 0, 1920 by 1080 | x 352, y 468, 620 by 348.8 |
| `step1.tug` | 2424 to 2798 | `film` | holds | x 352, y 468, 620 by 348.8 | x 352, y 468, 620 by 348.8 |
| `step1.shredded` | 2799 to 3263 | `film`, then `home` | follows, eases out | x 352, y 468, 620 by 348.8 | x 0, y 0, 1920 by 1080 |

## step2

Frames 3264 to 4757.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end |
| --- | --- | --- | --- | --- | --- |
| `step2.open` | 3264 to 3377 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step2.dial` | 3378 to 3731 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step2.slot` | 3732 to 4127 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step2.crank` | 4128 to 4631 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `step2.continue` | 4632 to 4757 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |

## pinball

Frames 4758 to 7277.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end | Lens | Focus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `pinball.seal` | 4758 to 5213 | `home`, then `film` | follows, pushes in | x 0, y 0, 1920 by 1080 | x 1131.4, y 345.6, 691.2 by 388.8 | 20 degrees, 57.4 mm | 3062 px, the point it looks at; then 1102 px, the point it looks at |
| `pinball.reveal` | 5214 to 5429 | `film`, then `table-wide` | follows, pushes in, eases out, cuts once (on frame 5292) | x 1131.4, y 345.6, 691.2 by 388.8 | floor corners (-11229.9, -16403.6) (13149.9, -16403.6) (1826.1, 5091.7) (93.9, 5091.7) | 20 degrees, 57.4 mm; then 35 degrees, 32.1 mm | 1102 px, the point it looks at; then 3217 px, aperture 5; then 2885 px, aperture 5 |
| `pinball.launch` | 5430 to 5597 | `table-wide`, then `film` | holds, follows, pushes in, eases out, cuts 6 times (on frame 5532, 5552, 5553, 5554, 5555, 5556) | floor corners (-11145.8, -16249.3) (13065.8, -16249.3) (1825.1, 5090.4) (94.9, 5090.4) | floor corners (125.6, -84.7) (3272.8, -84.7) (1933.8, 2221.1) (1464.6, 2221.1) | 35 degrees, 32.1 mm; then 76 degrees, 13 mm; then 66.63 degrees, 15.4 mm; then 62.89 degrees, 16.6 mm; then 58.94 degrees, 17.9 mm; then 54.94 degrees, 19.5 mm; then 51.08 degrees, 21.2 mm; then 40 degrees, 27.8 mm | 2881 px, aperture 5; then 154 px, aperture 7; then 242 px, aperture 7; then 263 px, aperture 7; then 287 px, aperture 7; then 314 px, aperture 7; then 340 px, aperture 7; then 416 px, aperture 7 |
| `pinball.lobby` | 5598 to 5807 | `film`, then `tier-3`, then `film`, then `table-lobby`, then `film` | holds, shakes, follows, pushes in, cuts 6 times (on frame 5609, 5610, 5613, 5688, 5707, 5734) | floor corners (125.6, -134.6) (3272.8, -134.6) (1933.8, 2171.2) (1464.6, 2171.2) | x 210.8, y 2465.3, 1474.1 by 829.2 | 40 degrees, 27.8 mm; then 20 degrees, 57.4 mm; then 56 degrees, 19 mm | 416 px, aperture 7; then 414 px, aperture 7; then 415 px, aperture 7; then 3062 px, the point it looks at; then 241 px, aperture 4; then 1164 px, the point it looks at; then 1139 px, the point it looks at |
| `pinball.coffee` | 5808 to 6059 | `film` | holds, shakes, follows, pushes in, cuts once (on frame 5859) | x 212, y 2465.7, 1473.6 by 828.9 | x 559.6, y 2995.3, 730.6 by 411 | 40 degrees, 27.8 mm | 1139 px, the point it looks at; then 565 px, aperture 12; then 678 px, aperture 12 |
| `pinball.replyAll` | 6060 to 6317 | `film` | holds, shakes, follows, pushes in, eases out, cuts 8 times (on frame 6090, 6120, 6172, 6174, 6175, 6178, 6181, 6216) | x 562, y 2995.7, 730.4 by 410.9 | x 270.6, y 3535.2, 1509.2 by 848.9 | 40 degrees, 27.8 mm; then 30 degrees, 37.8 mm | 637 px, aperture 12; then 791 px, aperture 12; then 390 px, the point it looks at; then 374 px, the point it looks at; then 369 px, the point it looks at; then 368 px, the point it looks at; then 367 px, the point it looks at; then 630 px, the point it looks at; then 1164 px, the point it looks at; then 1166 px, the point it looks at |
| `pinball.fired` | 6318 to 6527 | `film` | holds, shakes, follows, eases out, cuts 4 times (on frame 6342, 6343, 6432, 6495) | x 268.4, y 3535.6, 1509.2 by 848.9 | floor corners (-4281.5, 2385.1) (-270.2, -1006.7) (858.4, 4116.9) (583.3, 4349.5) | 40 degrees, 27.8 mm; then 35 degrees, 32.1 mm | 1166 px, the point it looks at; then 1098 px, the point it looks at; then 1164 px, the point it looks at; then 623 px, aperture 3; then 634 px, aperture 3 |
| `pinball.highway` | 6528 to 6797 | `film`, then `rail`, then `film` | holds, follows, pushes in, eases out, cuts 7 times (on frame 6534, 6563, 6564, 6586, 6666, 6690, 6750) | floor corners (-4756.2, 2327.4) (-490.4, -1433) (848.4, 4110.2) (575.3, 4350.9) | floor corners (2193.2, 2176.2) (2694.5, 5084.6) (648, 4414.6) (489.1, 3492.8) | 35 degrees, 32.1 mm; then 40 degrees, 27.8 mm | 606 px, aperture 3; then 415 px, aperture 5; then 347 px, aperture 5; then 322 px, aperture 5; then 1164 px, the point it looks at; then 745 px, aperture 16; then 1098 px, the point it looks at |
| `pinball.save` | 6798 to 6977 | `film` | holds, follows, pushes in, eases out, cuts 34 times (on frame 6816, 6872, 6896, 6899, 6900, 6901, 6902, 6903, 6904, 6905, 6906, 6907, 6917, 6918, 6919, 6920, 6921, 6922, 6923, 6924, 6933, 6934, 6935, 6936, 6937, 6938, 6939, 6940, 6941, 6942, 6943, 6944, 6945, 6951) | floor corners (2172.7, 2175.5) (2681.7, 5065) (648.8, 4409.3) (486.2, 3486.3) | floor corners (2127, 2319.3) (2626.7, 5152.3) (646.6, 4519.9) (482.7, 3591) | 40 degrees, 27.8 mm | 1098 px, the point it looks at; then 1164 px, the point it looks at; then 1273 px, aperture 12; then 1149 px, the point it looks at; then 903 px, the point it looks at; then 816 px, the point it looks at; then 728 px, the point it looks at; then 641 px, the point it looks at; then 557 px, the point it looks at; then 480 px, the point it looks at; then 414 px, the point it looks at; then 363 px, the point it looks at; then 333 px, the point it looks at; then 346 px, the point it looks at; then 387 px, the point it looks at; then 433 px, the point it looks at; then 482 px, the point it looks at; then 533 px, the point it looks at; then 586 px, the point it looks at; then 639 px, the point it looks at; then 693 px, the point it looks at; then 634 px, the point it looks at; then 581 px, the point it looks at; then 531 px, the point it looks at; then 438 px, the point it looks at; then 399 px, the point it looks at; then 367 px, the point it looks at; then 418 px, the point it looks at; then 471 px, the point it looks at; then 526 px, the point it looks at; then 582 px, the point it looks at; then 638 px, the point it looks at; then 694 px, the point it looks at |
| `pinball.drain` | 6978 to 7277 | `film`, then `home` | follows, cuts once (on frame 7024) | floor corners (2196.4, 2294.8) (2690.7, 5203) (647.1, 4528.8) (490.3, 3606.4) | x 0, y 4896, 1920 by 1080 | 40 degrees, 27.8 mm; then 20 degrees, 57.4 mm | 1098 px, the point it looks at; then 3062 px, the point it looks at |

## boss

Frames 7278 to 10436.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end |
| --- | --- | --- | --- | --- | --- |
| `boss.verify` | 7278 to 7577 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `boss.unfold` | 7578 to 8783 | `home`, then `view` | follows, pushes in | x 0, y 0, 1920 by 1080 | x 92.5, y 207.5, 1200 by 675 |
| `boss.slabs` | 8784 to 9341 | `view`, then `home` | follows, eases out | x 92.5, y 207.5, 1200 by 675 | x 0, y 0, 1920 by 1080 |
| `boss.popups` | 9342 to 9455 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `boss.lastStand` | 9456 to 9593 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `boss.collapse` | 9594 to 9665 | `home`, then `view` | follows, pushes in | x 0, y 0, 1920 by 1080 | x 299, y 269.1, 963.1 by 541.8 |
| `boss.finish` | 9666 to 10364 | `view` | holds, follows, pushes in, eases out, cuts 6 times (on frame 9781, 9838, 9839, 9840, 9864, 9930) | x 299.8, y 269.8, 960.8 by 540.4 | x 300, y 270, 960 by 540 |
| `boss.press` | 10365 to 10436 | `view`, then `home` | follows, eases out | x 300, y 270, 960 by 540 | x 0, y 0, 1920 by 1080 |

## decision

Frames 10437 to 11330.

| Beat | Frames | Camera | Move | Framing at the start | Framing at the end |
| --- | --- | --- | --- | --- | --- |
| `decision.wait` | 10437 to 10556 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `decision.letter` | 10557 to 10796 | `home` | holds, shakes | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `decision.metrics` | 10797 to 11138 | `home`, then `view`, then `home` | follows | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
| `decision.reset` | 11139 to 11330 | `home` | holds | x 0, y 0, 1920 by 1080 | x 0, y 0, 1920 by 1080 |
