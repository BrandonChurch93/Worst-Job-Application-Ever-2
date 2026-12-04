# FIGHT-CUES, sheet 3b: the fight on the real bars of the track

Fight helper, clock read Wed Dec  2 01:51:12 UTC 2026. Order: Change Note 013, item 12 with item 11. Written on the sound helper's map (MAP.md, map.bands.json; track "Worst-Job-Boss-Audio.mp3", sha256 begins eeed4fa8c00e6a4b, checked on arrival). Sheet 3b is sheet 3 of 01:40Z with two mends: five pairs of one-beat shots joined (3a, section 6), and bars 56 to 62 re-laid because of a rule of the arrow's own figure (3b, section 6a). It replaces sheet 2: sheet 2 was written on fight bars F1 to F28 before the map came, and the map showed that its phrases sat on the wrong kind of bars.

## 0. Below the bar, said first

- NOTHING OF THIS IS DRAWN. This is a cue sheet and a plan seen from above with marks. No film picture of the new fight exists.
- Every place (x, y) is PLANNED, not measured.
- The lint proves one thing only: on each cue's sixteenth the map has a hit of the class the cue names. Whether a blow READS on the music is for an ear; no one has heard the blocking yet. I cannot hear.
- The Breath (bars 70 to 71) is a stand-in length. Line 7 will not fit two bars (sound helper, ESTIMATE 12 to 15 s); its length will be a number read from the take.
- Two images lean on things the boss helper has NOT promised (light seen in dust or smoke): F1 at 62.3 (three bores light in the dust) and G5 (the lamp lights in the smoke). If they cannot be drawn, 62.3 becomes the dust clearing off the lit bores and G5 the smoke thinning off the standing boss. Plates torn off, a wing torn off and a cracked lamp were also not promised; they are written OUT of this sheet.
- The second form's own look (white core, lava in the seams, shield and wings off) is STATED from sheet 2; UNKNOWN whether the shield and wings can be SEEN to drop in the stop at 53.3. It is a wish to the boss helper.
- 58 shots, 135 cues, 57.150 s where 13.3 s stand now. Whether this can be whole by Thursday 10:00 AM MT I say by Wednesday noon; today's honest state is section 8.

## 1. The track and the fit (MEASURED by the sound helper unless said)

- 125.985 beats a minute, 4 beats a bar, bar 1 at 0.255 s, a bar 1.905 s = 114.3 frames at 60 a second, a beat 28.57 frames, a sixteenth 7.14 frames.
- The fight is bars 42 to 69 (28 bars, 53.340 s), the Breath bars 70 to 71 (3.810 s): track 78.360 s to 135.510 s, played as it is, no join, no stretch. Film time = track time minus 78.360 s plus the scene's music start.
- After it, as the Builder's frame has it: the charge on 72 to 80, the first words of the shout in the silence of 81, the blast on 82.
- New length of the scene's fight part: 3,429 frames = 57.150 s at 60 a second (now 13.3 s). With 42.1 on frame 8868 (a DRAFT; the film's cue file is the Builder's) bar 72.1 falls on frame 12297.
- Positions: 46.4 is bar 46 beat 4; 46.4+ the eighth after it; 46.4e and 46.4a the sixteenths before and after that eighth (counted 1 e + a).
- Cells (from the map, 16 a bar): X a hit in the low and the middle band together, K a low hit, k a soft low hit, S a hit in the middle band, h a high hit only, a dot nothing new.

## 2. The lint (skill beat-sync, scripts/cues.py, against map.bands.json)

```
MEASURED 135 cues, 0 mismatches, 0 captions, 0 warnings; LINT EXIT 0
```

## 3. The fight, phrase by phrase

Words: BLOCK, BACK, OVER, THROWN are the boss's answers to his blows. STRIKE is a blow of the boss. a-BLOCK, a-BACK, a-FLY, a-DOWN, a-UP are what happens to the arrow. CUT starts a new shot.

### A. It can be hit (bars 42 to 45)

The full band enters on 42.1 with single hard hits. The first form, whole. He finds out that it can be hit, and it finds out the same of him. Bar 45 thins (beats 2 and 3 are 11 dB down): the face-off; the pickup on 45.4 sets both off.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 42.1 | X | A1 | CUT A1. The big cannon fires at him. STRIKE | 960, 548 | 310, 481 |
| 42.3 | X | A1 | He backhands the shot in two. a-BLOCK | 960, 548 | 310, 481 |
| 42.3+ | K | A1 | One half blows corner gun 0, the other opens the slab behind him | 960, 548 | 310, 481 |
| 43.1 | K | A2 | CUT A2. Gone from his mark (dust, a tipped slab); he crosses 460 px low | 960, 548 | 330, 481 |
| 43.3 | S | A3 | CUT A3. Straight right into the shield. BLOCK: the plate holds, a ring round its rim | 960, 548 | 790, 500 |
| 43.4 | K | A3 | A foreleg spears the slab where he stood; he has pushed off the shield. STRIKE, dodged | 960, 548 | 705, 440 |
| 44.1 | X | A4 | CUT A4. Knee into the joint of the planted leg. OVER: it drops onto that knee | 960, 548 | 850, 490 |
| 44.2 | X | A5 | CUT A5. Flank flurry on the sixteenths, punch 1. BACK: rocked a hand's width east with each | 960, 548 | 872, 468 |
| 44.2e | S | A5 | punch 2: dent, rocked | 975, 540 | 887, 462 |
| 44.2+ | X | A5 | punch 3: dent, rocked | 990, 532 | 902, 456 |
| 44.2a | h | A5 | punch 4: dent, rocked | 1005, 524 | 917, 450 |
| 44.3 | S | A5 | Spin kick. BACK: it slides 115 px east on its knee | 1020, 515 | 935, 445 |
| 44.4 | X | A6 | CUT A6. The wing swat takes him square. STRIKE lands: a-BACK 300 px west, two furrows | 1135, 490 | 1010, 452 |
| 45.1 | S | A6 | His heels bite; he stops | 1135, 490 | 700, 460 |
| 45.2 | nothing new | A7 | CUT A7. The music thins. The boss gets off its knee; he opens and shuts one hand. Nothing else moves | 1135, 490 | 700, 460 |
| 45.4 | S | A7 | The pickup: both go at once | 1135, 490 | 700, 460 |

The bars as the map has them: 42: XkKK ..h. XKKK ...k; 43: KK.h ..K. S.Sh KXKK; 44: X.Sh XSXh SXX. XKSh; 45: SK.. .... .S.. S...

### B. The exchange (bars 46 to 49)

Bars 46 to 49 are dense (6.4 low hits a bar): the trade of blows sits here, not on the sparse bars. Every count of the trade is on a cell where the map has a hit; where bar 47 thins, the blows get heavier and fewer. The run of eight sixteenths at 49.3 lights the rocket rings.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 46.1 | X | B1 | CUT B1. They meet: fist on foreleg, a ring of force lifts the slab pieces. BLOCK and a-BLOCK: neither gives | 955, 470 | 850, 455 |
| 46.2 | X | B2 | CUT B2. He jabs; a foreleg parries. BLOCK | 965, 465 | 860, 450 |
| 46.2+ | K | B2 | It stabs; he bats the point aside. a-BLOCK | 975, 460 | 870, 445 |
| 46.3 | S | B2 | He hooks; the hook skids off the ducked crown. BLOCK | 985, 455 | 880, 440 |
| 46.4 | X | B3 | CUT B3. It stamps at him four times on the sixteenths; he backsteps each. Stamp 1, a hole. STRIKE, dodged | 970, 445 | 855, 425 |
| 46.4e | K | B3 | stamp 2, a hole | 945, 432 | 825, 410 |
| 46.4+ | K | B3 | stamp 3, a hole | 920, 418 | 795, 395 |
| 46.4a | K | B3 | stamp 4, a hole | 895, 405 | 765, 380 |
| 47.1 | K | B4 | CUT B4. He backfists; the other foreleg bars it. BLOCK | 880, 395 | 775, 378 |
| 47.1a | X | B4 | It stabs low; he hops it. STRIKE, dodged | 880, 395 | 775, 368 |
| 47.2+ | X | B4 | He front-kicks; crossed forelegs catch the shoe. BLOCK | 880, 395 | 780, 375 |
| 47.3 | X | B5 | CUT B5. It swats backhand; he takes it on a forearm and is turned half round. a-BLOCK | 880, 395 | 765, 370 |
| 47.4 | K | B5 | Out of the turn he drives a palm up; the flat of the long barrel takes it. BLOCK | 880, 395 | 785, 385 |
| 48.1 | S | B6 | CUT B6. Uppercut under the lamp: this one gets through. BACK: 200 px east, legs ploughing | 880, 395 | 800, 385 |
| 48.3 | S | B7 | CUT B7. Drop kick, both feet on the helm. OVER: onto its side | 1080, 405 | 990, 400 |
| 48.4 | X | B7 | From the ground it swings the long barrel. STRIKE lands: a-DOWN, he tumbles 340 px west | 1130, 410 | 1040, 398 |
| 49.1 | K | B8 | CUT B8. One hand ploughs a furrow under him | 1130, 410 | 700, 340 |
| 49.2 | S | B8 | He flips onto his feet | 1130, 410 | 640, 335 |
| 49.3 | S | B9 | CUT B9. The boss is up and backs to the middle; twelve rings light round its hull, one after another, on the run of eight sixteenths | 1130, 410 | 640, 335 |

The bars as the map has them: 46: X.Kh X.KK S... XKKK; 47: K..X ..X. X... K...; 48: S.KK SKK. S... XhK.; 49: KK.X S.XS SXKK SKSK

### C. Rockets (bars 50 to 53)

50.1 is an ordinary downbeat, so the rockets go without a hit of their own; the craters ride the two runs of sixteenths (50.2, 50.4). The phrase ends in the track's own stop (53.3 to 54.1, 0.77 s as the sound helper measured it): the shot throws him on 52.4, he breaks pillar 4 on 53.1, and in the stop the boss sheds its first form.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 50.1 | S | C1 | CUT C1. The rockets go: twelve trails. STRIKE | 1000, 430 | 640, 335 |
| 50.2 | X | C2 | CUT C2. He runs west; crater 1 where his last step was (the sixteenths) | 1000, 430 | 600, 330 |
| 50.2e | K | C2 | crater 2 | 1000, 430 | 545, 320 |
| 50.2+ | K | C2 | crater 3 | 1000, 430 | 490, 310 |
| 50.2a | h | C2 | crater 4 | 1000, 430 | 435, 300 |
| 50.3 | S | C2 | He turns on one hand, heels sliding | 1000, 430 | 400, 265 |
| 50.4 | X | C3 | CUT C3. Back east along the north edge; crater 5 (the sixteenths) | 1000, 430 | 460, 215 |
| 50.4e | K | C3 | crater 6 | 1000, 430 | 520, 200 |
| 50.4+ | K | C3 | crater 7 | 1000, 430 | 580, 195 |
| 50.4a | K | C3 | crater 8 | 1000, 430 | 640, 200 |
| 51.1 | h | C3 | He jumps | 1000, 430 | 690, 210 |
| 51.1a | X | C3 | A rocket bursts on the slab under him | 1000, 430 | 715, 222 |
| 51.3 | S | C4 | CUT C4. Roundhouse: he turns the last rocket round | 1000, 430 | 735, 235 |
| 51.4 | K | C4 | The rocket runs back at the boss | 1000, 430 | 745, 245 |
| 52.1 | S | C5 | CUT C5. It bursts on the flank of the boss. BACK: half a step, the hull thrown round | 1000, 430 | 760, 260 |
| 52.2 | K | C5 | He comes down through the smoke: four running steps on the sixteenths | 1030, 440 | 790, 290 |
| 52.3 | S | C6 | CUT C6. Flying side kick at the shield. BLOCK: shield turned in, a foreleg crossed behind; he bounces off over its back | 1030, 440 | 925, 420 |
| 52.4 | X | C7 | CUT C7. It fires where he hangs. STRIKE lands: a-FLY east | 1030, 440 | 1120, 365 |
| 53.1 | X | C7 | He goes into pillar 4, which breaks at the hit | 1030, 440 | 1384, 352 |
| 53.2 | S | C8 | CUT C8. He comes down with the chips in front of the stump, on one knee | 1030, 440 | 1300, 400 |
| 53.3 | nothing new | C8 | THE STOP. Dust hangs. The shield and both wings drop off the boss. Nothing else moves; he gets up | 1030, 440 | 1300, 400 |

The bars as the map has them: 50: SK.K XKKh S... XKKK; 51: h..X h.X. S.K. K..k; 52: S.h. KXKK S... XShK; 53: XS.X S.SK .... ....

### D. Second form and the charge (bars 54 to 57)

54.1 is the second hardest first beat of the fight (19 dB over the beat before): the roar. Bars 54 to 57 are the sparsest (loud beats 54.1, 55.3, 56.1; bar 57 has no low band): single heavy things, with room between. The charge lands on 55.3, the stump goes on 56.1, the slide runs through the quiet of 56.3 to 56.4, and he stops it in bar 57.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 54.1 | X | D1 | CUT D1. The roar: white core, lava in the seams, the second form. A ring of force leaves it; pillars 0 and 5 tilt | 1030, 440 | 1300, 400 |
| 54.2+ | S | D2 | CUT D2. The ring reaches him: forearms crossed. a-BLOCK, a-BACK 55 px, until his heels stop on the stump | 1030, 440 | 1300, 400 |
| 54.3 | k | D2 | He drops his arms and sets his feet; the slab cracks under the plant | 1030, 440 | 1352, 392 |
| 54.4 | S | D3 | CUT D3. The helm lowers | 1030, 440 | 1352, 392 |
| 55.1 | nothing new | D3 | Nothing moves | 1030, 440 | 1352, 392 |
| 55.2 | S | D4 | CUT D4. It comes: the charge. STRIKE | 1030, 440 | 1352, 392 |
| 55.3 | X | D5 | CUT D5. He takes the helm on both hands. a-BLOCK. The stump at his back holds them | 1245, 400 | 1352, 392 |
| 55.4 | X | D5 | The stump cracks, cracks, cracks (three sixteenths) | 1250, 398 | 1357, 390 |
| 56.1 | S | D6 | CUT D6. The stump goes. They are through it: a-BACK, his shoes ploughing | 1290, 385 | 1400, 372 |
| 56.2e | K | D6 | Slab pieces at the lens | 1450, 380 | 1560, 385 |
| 56.3 | nothing new | D7 | CUT D7. Between the two: gloves on the lamp, arms shaking. The long slide; only the scrape | 1600, 400 | 1710, 408 |
| 57.1 | h | D8 | CUT D8. He stops it dead, a heel from the east edge; the lip breaks. a-BACK 500 px in all. The track thins here: a stop, not a hit | 1740, 425 | 1850, 430 |
| 57.2 | S | D8 | It pushes. Nothing gives | 1740, 425 | 1850, 430 |
| 57.3 | h | D9 | CUT D9. He lets the helm come and drops under it | 1740, 425 | 1850, 430 |
| 57.4 | S | D9 | His shoulder is under the hull, knees bent | 1740, 425 | 1800, 428 |

The bars as the map has them: 54: XKS. ..Sk k... S...; 55: ..S. S... X..K XKS.; 56: SKX. .Kk. .... .k..; 57: h... S... h.S. S...

### E. The lift, the slams, the throw (bars 58 to 61)

Loud beats 58.1 and 59.3 with near silence between (58.3 to 59.1): the lift on 58.1, the boss held overhead through the quiet, thrown down on 59.3. Then he has it by the long barrel and swings it over his head: once on the run of bar 60 (down on pillar 5 on 60.3), twice as fast on the eight sixteenths of 61.1 to 61.2 (down on 61.1+ and 61.2+, both strong cells). Nothing new sounds after 61.3: at the top of the last swing he lets go, and the boss crosses the arena in the air.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 58.1 | S | E1 | CUT E1. He lifts. The forelegs leave the ground | 1740, 425 | 1800, 428 |
| 58.1+ | X | E1 | The hind legs leave it | 1740, 425 | 1800, 428 |
| 58.2 | K | E2 | CUT E2. Arms locked: the boss over his head, legs treading air | 1800, 428 | 1800, 428 |
| 58.3+ | k | E2 | Held. One shoe sinks an inch into the slab | 1800, 428 | 1800, 428 |
| 59.1+ | S | E3 | CUT E3. He runs west with it: step 1 | 1760, 420 | 1760, 420 |
| 59.2 | S | E3 | step 2 | 1720, 412 | 1720, 412 |
| 59.2+ | S | E3 | step 3 | 1680, 405 | 1680, 405 |
| 59.3 | S | E4 | CUT E4. He throws it down on its back before him. OVER: the slab breaks in a star | 1490, 400 | 1640, 400 |
| 59.4 | X | E4 | It bounces; he has the long barrel in both hands | 1485, 400 | 1640, 400 |
| 60.1 | S | E5 | CUT E5. He heaves: by the barrel the boss comes up off the ground | 1490, 400 | 1640, 400 |
| 60.2 | K | E5 | Over his head, upside down, at the top of the arc | 1640, 400 | 1640, 400 |
| 60.3 | K | E5 | Down on the other side, on pillar 5, which breaks under it. OVER | 1790, 400 | 1640, 400 |
| 60.3+ | X | E5 | The top of the pillar comes down on it | 1790, 400 | 1640, 400 |
| 60.4+ | X | E6 | CUT E6. Again, twice as fast: it comes up | 1790, 400 | 1640, 400 |
| 61.1 | S | E6 | over his head | 1640, 400 | 1640, 400 |
| 61.1+ | X | E6 | down on the west side. OVER | 1490, 400 | 1640, 400 |
| 61.2 | S | E6 | over his head | 1640, 400 | 1640, 400 |
| 61.2+ | S | E6 | down on the east side. OVER | 1790, 400 | 1640, 400 |
| 61.3 | S | E7 | CUT E7. Up once more, and at the top he lets go. THROWN: 1,400 px west, clean over the arena | 1640, 400 | 1640, 400 |
| 61.4 | nothing new | E7 | Nothing new sounds. The boss crosses the whole arena in the air | 940, 385 | 1640, 400 |

The bars as the map has them: 58: S.X. K.Xk ..k. ....; 59: ..S. S.S. SKhh X.SK; 60: SKSK K..k KkX. SKX.; 61: SKXS SKSK S... ....

### F. It will not stay down (bars 62 to 65)

62.1 is the heaviest first beat of the fight: the boss comes down on pillar 0. Then this section's one run of a cut on every hit: the three beams (62.4, 63.1, 63.2+).

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 62.1 | X | F1 | CUT F1. It lands on its back on pillar 0. The heaviest hit of the fight | 240, 372 | 1640, 400 |
| 62.2 | K | F1 | The top of pillar 0 comes down across it | 240, 372 | 1620, 395 |
| 62.3 | X | F1 | Dust. Three bores light in it | 240, 372 | 1560, 385 |
| 62.4 | X | F2 | CUT F2. Beam 1 across the arena; he is already running and goes over it. STRIKE, dodged | 250, 372 | 1400, 360 |
| 63.1 | K | F3 | CUT F3. Beam 2; he slides under it on his knees | 250, 372 | 1100, 340 |
| 63.2+ | X | F4 | CUT F4. Beam 3; he runs up the stump of pillar 1 and turns over it; the beam takes the top of the stump | 250, 372 | 640, 345 |
| 63.3 | S | F4 | He lands running: four steps on the sixteenths | 250, 372 | 520, 360 |
| 63.4 | S | F5 | CUT F5. Both fists down. BLOCK: the blades of the helm cross, sparks | 260, 372 | 370, 372 |
| 64.1 | X | F5 | The helm comes up under him. STRIKE lands: a-UP | 260, 372 | 360, 372 |
| 64.2 | K | F6 | CUT F6. Three card heights up and over the helm, turning backward | 260, 372 | 330, 372 |
| 64.3 | S | F6 | The top of the throw; he tucks | 260, 372 | 300, 372 |
| 65.1 | S | F7 | CUT F7. Heel onto the brow. OVER: chin into the floor, hind legs up | 260, 372 | 330, 372 |
| 65.2+ | X | F8 | CUT F8. He lands beyond it on the west brink and turns | 250, 385 | 95, 372 |
| 65.3 | S | F8 | Straight left into the lamp. BACK: 290 px east on its chin, over the run of four | 250, 385 | 150, 378 |
| 65.4 | X | F8 | It digs in, gets its legs under it and turns its guns on him | 540, 400 | 110, 385 |

The bars as the map has them: 62: X.SK K.kk XKSh X.XS; 63: K... h.X. SKXK ShKK; 64: X.h. K... S.XK h.hh; 65: S... h.X. SKXK X.KK

### G. The blasts (bars 66 to 69)

66.2 is the only beat in 62 to 69 where nothing new starts: the shots hang in the air. The eight sixteenths of 67.3 to 67.4 are eight hand blasts. After the downbeat of 69 three sixteenths are empty: the last blast is on its way. The run of four at 69.4 is the slab cracking round the fallen boss.

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 66.1 | X | G1 | CUT G1. Its last volley: three shots (66.1, 66.1+, 66.1a). STRIKE | 540, 400 | 110, 385 |
| 66.2 | nothing new | G1 | The one quiet beat. The shots in the air; his hands open | 540, 400 | 110, 385 |
| 66.3 | S | G2 | CUT G2. He bats shot 1 aside, left hand. a-BLOCK | 540, 400 | 110, 385 |
| 66.3+ | X | G2 | He bats shot 2 aside, right hand. a-BLOCK. Shot 3 goes by his head | 540, 400 | 110, 385 |
| 66.4a | K | G2 | Shot 2 takes pillar 2 behind him | 540, 400 | 110, 385 |
| 67.1 | X | G3 | CUT G3. Hand blast 1, right hand. BACK: a step with each | 540, 400 | 110, 385 |
| 67.1+ | S | G3 | blast 2, left hand. BACK a step | 560, 409 | 125, 387 |
| 67.2+ | X | G3 | blast 3. BACK a step | 580, 418 | 140, 389 |
| 67.3 | S | G4 | CUT G4. Hand over hand on the eight sixteenths, walking into it: blast 4 | 600, 427 | 160, 392 |
| 67.3e | K | G4 | blast 5 | 624, 437 | 180, 395 |
| 67.3+ | S | G4 | blast 6 | 648, 447 | 200, 398 |
| 67.3a | K | G4 | blast 7 | 672, 457 | 220, 400 |
| 67.4 | S | G4 | blast 8; the smoke begins to swallow it | 696, 467 | 240, 402 |
| 67.4e | X | G4 | blast 9 | 720, 478 | 260, 405 |
| 67.4+ | K | G4 | blast 10 | 745, 489 | 280, 407 |
| 67.4a | K | G4 | blast 11 | 770, 500 | 300, 410 |
| 68.1 | X | G5 | CUT G5. He stops. Smoke where the boss was | 770, 500 | 300, 410 |
| 68.1+ | S | G5 | The lamp lights in it | 770, 500 | 300, 410 |
| 68.2+ | X | G6 | CUT G6. It fires through the smoke; crossed forearms. STRIKE lands: a-BACK 60 px, onto one knee | 770, 500 | 300, 410 |
| 68.3 | S | G6 | His knee ploughs; he stops | 770, 500 | 240, 405 |
| 68.4 | S | G7 | CUT G7. Off the knee, both hands together; the light gathers | 770, 500 | 240, 405 |
| 69.1 | X | G7 | The last blast, both hands | 770, 500 | 240, 405 |
| 69.2+ | K | G8 | CUT G8. It takes the boss square | 770, 500 | 240, 405 |
| 69.3 | S | G8 | OVER: off its feet backward, plates on the four sixteenths | 790, 515 | 240, 405 |
| 69.4 | S | G8 | Down at its mark; the slab cracks round it on the last three sixteenths. The fall follows as it stands | 829, 544 | 240, 405 |

The bars as the map has them: 66: X.XK .... S.XK .kkK; 67: XKS. ..XK SKSK SXKK; 68: XkS. ..X. S.Kh SKhh; 69: X... ..K. SKXK SSSS

### H. Breath (bars 70 to 71)

Bars 70 and 71 have no onset until the pickup at 71.4 (a held sound, 9 to 11 dB down). A stand-in length: the take of line 7 will be longer, and the Breath then takes its length from the take (sound helper, MAP.md section 7).

| Bar.beat | Map | Shot | What happens | Boss x, y | Arrow x, y |
|---|---|---|---|---|---|
| 70.1 | nothing new | H1 | CUT H1. The band is gone; one held sound. He stands, arms down, and breathes | 829, 544 | 240, 405 |
| 70.3 | nothing new | H1 | One leap | 829, 544 | 240, 405 |
| 71.1 | nothing new | H2 | CUT H2. He lands on his mark and turns to the hole: the stance | 829, 544 | 567, 742 |
| 71.4 | S | H2 | The pickup: the first spark in his hands. The power up follows on 72.1 | 829, 544 | 567, 742 |

The bars as the map has them: 70: .... .... .... ....; 71: .... .... .... S...

## 4. The counts (printed by fight.py check, not typed)

- His blows: 22 kinds, each thrown once: straight right, knee, flurry of four, spin kick, clash, jab, hook, backfist, front kick, palm, uppercut, drop kick, roundhouse, flying side kick, lift and slam, overhead swings, throw, hammer, heel drop, straight left, hand blasts, two hand blast. The hand blasts are 12: 11 single ones and the last with both hands.
- The boss answers every one: BLOCK 9, BACK 6, OVER 6, THROWN 1. By blow: straight right BLOCK; knee OVER; flurry of four BACK; spin kick BACK; clash BLOCK; jab BLOCK; hook BLOCK; backfist BLOCK; front kick BLOCK; palm BLOCK; uppercut BACK; drop kick OVER; roundhouse BACK; flying side kick BLOCK; lift and slam OVER; overhead swings OVER; throw THROWN; hammer BLOCK; heel drop OVER; straight left BACK; hand blasts BACK; two hand blast OVER.
- The boss strikes 17 times: cannon, spear, wing swat, foreleg, stab, four stamps, low stab, backhand swat, barrel bat, rockets, cannon, ring, charge, three beams, helm butt, volley, bore shot.
- The arrow is knocked about 7 times: a-BACK 4 (the wing swat 300 px, the ring 55 px, the charge 500 px, the bore shot 60 px), a-FLY 1 (into pillar 4), a-DOWN 1 (the barrel, a tumble of 340 px), a-UP 1 (the helm). He blocks 5 strikes outright (the split cannon shot, the foreleg in the clash, a stab, the backhand swat, the volley), blocks and is still driven back by 2 (the ring, the charge), and gets out of the way of 5. Of the boss's 17 strikes 5 land clean (the wing swat, the barrel, the cannon shot, the helm, the bore shot).
- The four pillars that stand when round two starts all go by the fight's own blows: pillar 4 by his body (53.1), pillar 5 by the swung boss (60.3), pillar 0 by the boss landing (62.1), pillar 2 by a shot he bats aside (66.4a).

## 5. The ground

- Where it goes: the west (A), the middle north of the kept ground (B), the north edge (C), east into pillar 4 (C), east to the brink (D), the east (E), the whole width in the air (E7), the west again (F, G), then one leap to his mark (H).
- The kept ground: no mark of the fight lies within 140 px of the line (440, 650) to the Submit button (960, 650), on any slab (the arena helper's answer of 01:27Z: the middle slab stays to the end, so a mark on it stays too; my check now holds on every slab). fight.py check tests all 22 marks against it. The boss falls at its own mark (829, 544) as the film has it now; that is the standing staging, not a mark of mine.
- Marks left behind, each from the shot named: furrows of his heels (A6, B8, D2, D6 to D8, F3, G6), ploughs of the boss (A5, B6, F8, G4), four stamp holes (B3), the dents of his tumble (B7), nine craters (C2, C3), stars under the slams (E4, E5), the beams' line (F2). The arena helper has one kind today, a crack line; furrows with lips, dents and the broken lip of the east brink are new work there and NOT promised.

## 6. The shots: 58, no two alike

One row a shot with its first and last frame, its contacts and the places is in FIGHT-SHOTS.md; every cue with its frame is in FIGHT-FRAMES.md. "Was" is the shot of sheet 2 that held the same action, for the camera helper's lens list.

| Shot | From | Was | What it is |
|---|---|---|---|
| A1 | 42.1 | A1 | The big cannon fires at him. STRIKE |
| A2 | 43.1 | A2 | Gone from his mark (dust, a tipped slab); he crosses 460 px low |
| A3 | 43.3 | A3, A4 | Straight right into the shield. BLOCK: the plate holds, a ring round its rim |
| A4 | 44.1 | A5 | Knee into the joint of the planted leg. OVER: it drops onto that knee |
| A5 | 44.2 | A6 | Flank flurry on the sixteenths, punch 1. BACK: rocked a hand's width east with each |
| A6 | 44.4 | A7 | The wing swat takes him square. STRIKE lands: a-BACK 300 px west, two furrows |
| A7 | 45.2 | new | The music thins. The boss gets off its knee; he opens and shuts one hand. Nothing else moves |
| B1 | 46.1 | D1 | They meet: fist on foreleg, a ring of force lifts the slab pieces. BLOCK and a-BLOCK: neither gives |
| B2 | 46.2 | D2 | He jabs; a foreleg parries. BLOCK |
| B3 | 46.4 | D3 | It stamps at him four times on the sixteenths; he backsteps each. Stamp 1, a hole. STRIKE, dodged |
| B4 | 47.1 | D2 | He backfists; the other foreleg bars it. BLOCK |
| B5 | 47.3 | D3 | It swats backhand; he takes it on a forearm and is turned half round. a-BLOCK |
| B6 | 48.1 | D4 | Uppercut under the lamp: this one gets through. BACK: 200 px east, legs ploughing |
| B7 | 48.3 | D5, D6 | Drop kick, both feet on the helm. OVER: onto its side |
| B8 | 49.1 | D7 | One hand ploughs a furrow under him |
| B9 | 49.3 | B1 | The boss is up and backs to the middle; twelve rings light round its hull, one after another, on the run of eight sixteenths |
| C1 | 50.1 | B1 | The rockets go: twelve trails. STRIKE |
| C2 | 50.2 | B2 | He runs west; crater 1 where his last step was (the sixteenths) |
| C3 | 50.4 | new | Back east along the north edge; crater 5 (the sixteenths) |
| C4 | 51.3 | B3 | Roundhouse: he turns the last rocket round |
| C5 | 52.1 | B4 | It bursts on the flank of the boss. BACK: half a step, the hull thrown round |
| C6 | 52.3 | B5 | Flying side kick at the shield. BLOCK: shield turned in, a foreleg crossed behind; he bounces off over its back |
| C7 | 52.4 | B6 | It fires where he hangs. STRIKE lands: a-FLY east |
| C8 | 53.2 | B7 | He comes down with the chips in front of the stump, on one knee |
| D1 | 54.1 | C1 | The roar: white core, lava in the seams, the second form. A ring of force leaves it; pillars 0 and 5 tilt |
| D2 | 54.2+ | C2 | The ring reaches him: forearms crossed. a-BLOCK, a-BACK 55 px, until his heels stop on the stump |
| D3 | 54.4 | C3 | The helm lowers |
| D4 | 55.2 | E1 | It comes: the charge. STRIKE |
| D5 | 55.3 | E2 | He takes the helm on both hands. a-BLOCK. The stump at his back holds them |
| D6 | 56.1 | E3 | The stump goes. They are through it: a-BACK, his shoes ploughing |
| D7 | 56.3 | E4 | Between the two: gloves on the lamp, arms shaking. The long slide; only the scrape |
| D8 | 57.1 | E5 | He stops it dead, a heel from the east edge; the lip breaks. a-BACK 500 px in all. The track thins here: a stop, not a hit |
| D9 | 57.3 | new | He lets the helm come and drops under it |
| E1 | 58.1 | E6 | He lifts. The forelegs leave the ground |
| E2 | 58.2 | new | Arms locked: the boss over his head, legs treading air |
| E3 | 59.1+ | new | He runs west with it: step 1 |
| E4 | 59.3 | new | He throws it down on its back before him. OVER: the slab breaks in a star |
| E5 | 60.1 | E7 | He heaves: by the barrel the boss comes up off the ground |
| E6 | 60.4+ | new | Again, twice as fast: it comes up |
| E7 | 61.3 | E7 | Up once more, and at the top he lets go. THROWN: 1,400 px west, clean over the arena |
| F1 | 62.1 | F1, F2 | It lands on its back on pillar 0. The heaviest hit of the fight |
| F2 | 62.4 | F3 | Beam 1 across the arena; he is already running and goes over it. STRIKE, dodged |
| F3 | 63.1 | F4 | Beam 2; he slides under it on his knees |
| F4 | 63.2+ | F5 | Beam 3; he runs up the stump of pillar 1 and turns over it; the beam takes the top of the stump |
| F5 | 63.4 | F6, F7 | Both fists down. BLOCK: the blades of the helm cross, sparks |
| F6 | 64.2 | F8 | Three card heights up and over the helm, turning backward |
| F7 | 65.1 | F9 | Heel onto the brow. OVER: chin into the floor, hind legs up |
| F8 | 65.2+ | F10 | He lands beyond it on the west brink and turns |
| G1 | 66.1 | G1 | Its last volley: three shots (66.1, 66.1+, 66.1a). STRIKE |
| G2 | 66.3 | G1 | He bats shot 1 aside, left hand. a-BLOCK |
| G3 | 67.1 | G2 | Hand blast 1, right hand. BACK: a step with each |
| G4 | 67.3 | G3, G4 | Hand over hand on the eight sixteenths, walking into it: blast 4 |
| G5 | 68.1 | G5 | He stops. Smoke where the boss was |
| G6 | 68.2+ | G6 | It fires through the smoke; crossed forearms. STRIKE lands: a-BACK 60 px, onto one knee |
| G7 | 68.4 | G7 | Off the knee, both hands together; the light gathers |
| G8 | 69.2+ | G8 | It takes the boss square |
| H1 | 70.1 | H1 | The band is gone; one held sound. He stands, arms down, and breathes |
| H2 | 71.1 | H2 | He lands on his mark and turns to the hole: the stance |

Lengths: a beat is 28.6 frames (0.48 s). Sheet 3 had 16 shots of one beat; that broke the skill's rule (a cut on every hit for at most one bar a section) in bars 62 to 64, and a blow and its answer are better seen in one shot. So five pairs were joined in 3a: the flurry with the spin kick (A5), the drop kick with the barrel that answers it (B7), the landing with the dust (F1), the hammer with the helm that answers it (F5), his landing with the straight left and the boss digging in (F8). Shots of one beat left: 8 (A4, B1, B3, C1, C6, D4, E1, F2). The flash bars: bar 44 (42 to 45) and the three beams (62 to 69).

### 6a. Why bars 56 to 62 changed in 3b

READ in my own file (src/boss/fight/choreo.ts, its first lines): the arrow's figure lives in ONE plane that shows its white face to the south, so every blow of his goes east, west, up or down. He cannot turn about his own upright axis without being seen edge on (the owner's note 010: "he kind of turned sideways"). Sheets 3 and 3a had him spin the boss round himself on the level, twice: that cannot be drawn with this figure. In 3b he swings it OVER his head, in his own plane: up on one side, upside down above him, down on its back on the other side. Three swings (pillar 5 breaks under the first), then at the top of the fourth he lets go. For the same reason the long slide of bars 56 to 57 runs east and does not bend south-east: he and the boss stay on one east-west line while they are locked. 4 cues fewer; every other bar is as in 3a.

What keeps two neighbours apart is written into the action, not left to the lens alone: no kind of blow comes twice; the answers change (a block is followed by a knock back, a knock back by a fall); the place changes (the map above); and who is in the air changes. The lens for each is the camera helper's (FIGHT-LENSES.md, written on sheet 2; its rule: neighbours differ by 30 degrees round, 20 degrees up, or half again in size).

## 7. What changed against sheet 2, and why

- The trade of blows moved from bars 54 to 57 (the sparsest of the fight) to bars 46 to 49 (dense), and is now fought against the FIRST form.
- The second form no longer claims a hit on 50.1 (the map has none). It arrives in the stop at 53.3 and roars on 54.1.
- The charge, the catch, the stump of pillar 4 and the slide sit on the single loud beats of 54 to 57.
- New: the boss held overhead through the quiet of bar 58 and thrown down on 59.3; then swung over his head by the long barrel three times, on the two runs of sixteenths, and let go on 61.3.
- The fast hand blasts sit on the eight sixteenths of 67.3 to 67.4; the one quiet beat is 66.2 (68.3 is not quiet).
- The whole east side is used as far as the brink.
- Every cue now names a cell of the map; sheet 2 had none.

## 8. What it hangs on (said plainly)

1. The boss helper's 15 answers as drafts by Wednesday noon (it said yes to all 15 as drafts at 01:20Z; NOT promised: plates or a wing torn off, a cracked lamp, light in dust or smoke). At 01:47Z it said YES as drafts by Wednesday noon to: a new call cutting the last one short, the boss lifted and carried overhead, the slam onto its back (one doubt: the helm blades against the floor), and the swing as a rough draft; that yes was given for the level swing of sheet 3a. Whether the swing OVER his head of 3b can be a draft by then is UNKNOWN until it answers. The pillar the swung boss breaks (60.3) is not its to break.
2. The camera helper's 58 lens rows, made from FIGHT-SHOTS.md.
3. The film's cue file (the Builder's): the fight grows from 13.3 s to 57.150 s, so every cue from ROUND2 on moves. I change nothing there.
4. My own part: the arrow's acting for these cues. READ today in choreo.ts: the pose library has most of the blows (straights, hooks, backhand, uppercut, kick, spin kick, heel, hammer, palm, bat, elbow, both fists). ESTIMATE: about a dozen poses are new (knee, roundhouse, front kick, jab, the catch and plough, the lift, the carry, the swing, the release, the hand furrow, the kneel, batting a shot aside), and about 100 placements. None of it is begun.

## 9. Files

| File | What |
|---|---|
| FIGHT-CUES.md | this sheet |
| fight.py | the sheet as data, with the checks (python3 fight.py check, json, table, shots) |
| cues.json, cues.compiled.json, CUES.md | the skill's cue sheet, its compiled form and its table |
| FIGHT-FRAMES.md, FIGHT-SHOTS.md | every cue and every shot with frames at 60 a second (42.1 on frame 8868, a draft) |
| blocking/rough3-with-track.mp4 | the rough blocking, 960 by 540, 60 frames a second, 57.150 s, with the track cut from 78.360 s laid under it (cut and laid, nothing generated; it lies outside every repo) |
| sheets/K3-1 to K3-4.png, sheets/P4-fight-plan.png | contact sheets of the blocking (one tile a cue, bar.beat on each) and the plan of the whole fight |
| map/ | the sound helper's MAP.md, map.bands.json, map.json, map.png |


## 10. Changes held since sheet 3b (a dated list; no new sheet letter until the Builder says so)

Sheet 3b above is as sent at 01:51Z and is the sheet that goes to Partner. What follows is collected in the working data (fight.py) and is NOT in the tables above.

| clock (UTC, read) | bars | change | why |
|---|---|---|---|
| 01:54Z | 60 | The boss comes down on pillar 5 on 60.3+ and no longer on 60.3 (14 frames later); 60.3 becomes "past the top, coming down". | MEASURED by the sound helper: 60.3 is the weakest cell of its bar (6 dB down), 60.3+ the strong one (6.9 dB over the cell before). |
| 01:54Z | 61 | No change: the landing on 61.2+ stays, though it is 8 dB lighter in the low band than the sixteenths beside it. | The three fast half swings run in even eighths; a landing on the last sixteenth would leave 7 frames from the ground to the top of the throw. |
| 01:58Z | 53 to 62 | Places only, no cue moved: while they are locked the boss's middle is 230 px from his feet, not 110 (charge, slide, stop); the stop is the boss at (1620, 425) with him at (1850, 430); he swings it from (1530, 400), the boss's middle coming down 230 px to each side, at (1300, 400) and (1760, 400); the throw is 1,290 px. He stands west of the stump of pillar 4, on its line, when the charge comes. | MEASURED on the boss as it stands in the film (its helper's top.ts, read only): feet 255 px from its middle, the helm's face 154 px ahead, the long barrel's muzzle 274 px ahead and 158 px up. The plan's marks stood inside its legs. |
| 01:58Z | all | STILL TO COME: every other place where he strikes the boss, read from the poses once they are keyed (the fist on the boss decides, not the plan's mark). | The same measure. |
| 02:01Z | 70 to 71 | The Breath (H) in the Builder's working draft, Way A: after the fall at the end of bar 69, 11 beats with no music (range 9 to 14), then bars 70 and 71 as they stand; cues 70.3, 71.1 and the pickup 71.4 keep their places inside those two bars; 72.1 comes 19 beats = 9.05 s after the end of bar 69 instead of 8 beats. No cue of the fight (bars 42 to 69) moves. | ESTIMATE of the sound helper from the MEASURED pace of the new takes (line 7 about 7.3 s); the number comes from the take's marks. H stays a number in the score. |
| 01:59Z | 59 | No cue moved: the slam on 59.3 is a roll about its long axis, so the long barrel lies toward him at (1530, 400); he does not step round to take it. | STATED by the boss helper. |
| 02:15Z | 46 to 49 | Places only: in phrase B the boss stands 55 px further east than planned, at every cue. | MEASURED on the keyed poses: at the planned distance his fist stood inside the shield plate (149 px ahead of its middle). |
| about 02:20Z | 44 to 45 | The swat's knock-back on 44.4 carries him 440 px west, not 300; he stops on 45.1 at (539, 502). The flurry of four on 44.2 lands on the cheek of the helm, not the flank. | Looked at on film frames: at 300 px the stop stood inside the frame of the blow; the flank is behind the south foreleg from every eye that shows him. |
| about 02:25Z | 48 to 49 | His tumble on 48.4 is 280 px, not 340; it ends at (450, 439). | 340 px ended inside the foot of pillar 1's row. |
| about 02:25Z | 50 to 53 | Route only: his run under the rockets goes south of pillar 1's row and comes back north of it along y 282. | A straight line passed through pillar 1. |
| about 02:27Z | 55 to 57 | The push of the charge bends south and ends with him at (1785, 505), the boss's middle at about (1525, 485); 270 px from pillars 5 and 6. | STATED by the boss helper: a line that passes a pillar's middle at less than 300 px reads as a leg through it. Still 30 px short of its rule; it sends feet per frame. |
| 02:36Z | 48 | From 48.3 the boss is 60 px further west: 48.3 (1075, 405), 48.4 (1125, 410). | The boss helper's advice: its fall onto its side stood against the stump of pillar 4. |
| 02:36Z | 62 to 69 | Places only: the boss 63.1 (290, 395), 63.2+ (340, 420), 63.3 (365, 432), 63.4 to 65.2+ (380, 440), 65.4 to 67.1 (670, 440), then 12 px east and 6.5 px south with each blast to 67.4a (790, 505), 69.3 (806, 520), 69.4 (829, 544). | Read from the keyed poses, the same measure as 01:58Z. |
| 02:36Z | 63 | 63.2+ is a wheel in the air over the third beam; the run up pillar 1 is out. | Pillar 1 stood between him and every eye that shows him. |
| 02:36Z | 65 | 65.3 is a straight left into the upturned hind end, from behind it at (144, 452). | Its chin is down and its helm away from him after the heel. |
| about 02:20Z | all | The column of light round him is off for the whole fight. | Looked at on film frames: it hid him at 44.3. |
| 02:41Z | 70 to 71 | The Breath, a third case: the sound helper's draft A3 has 10 silent beats after bar 69 and then bars 70 and 71 (18 beats in all), 72.1 on the start of the screamed STUDENT. Cases so far: 11 silent beats (Way A), 13 beats (draft A2, as its helper counts), 10 silent beats (A3). No cue of bars 42 to 69 moves; the number is set from the take's marks and none is typed in as fixed. NOT YET in the score: the silent beats as one number that moves 70.1 and after. | STATED by the sound helper (stand-ins, for timing only). |
| 02:41Z | all | All eight phrases are keyed as a first pass: every blow of the sheet has a pose on its beat. The boss's answers are its helper's and are not drawn yet. | For the record. |
| 02:56Z | 68 | The bore shot on 68.2+ puts him 120 px back on his shoes, not 60; from 68.3 he is at about (214, 462). No cue moved. | A test of mine holds every strike that knocks him BACK, DOWN, UP or flying to 100 px or more; at 60 px the knock did not read as one. |
| 02:56Z | 44, 46, 47, 52, 65 | Poses only, no cue moved: the flurry of four is four different fists (straight left, right hook, left hook, straight right); the clash of 46.1 is an overhand right; the jab of 46.2 is upright and short; the hook of 46.3 is a leaping left with the knees drawn up; the palm of 47.4 comes from a low wide stance; the flying side kick of 52.3 has the body laid flat; the straight left of 65.3 is a deep lunge. | Note 013: "some of the scenes look like an exact copy from one another". MEASURED on the keyed poses: the jab and the straight left were one pose, and five more pairs stood too near. A test now holds any two blows 40 apart (28 inside the flurry). |
| 02:56Z | all | Every heavy blow of a fist or a shoe (force 0.6 or more) has a wide flash BEHIND the limb for one frame; light blows keep the small star. NOT YET SEEN on a film frame. | The sheet critic on sheet A-film2: black limbs on a black machine are not read; the limb must stand against something light. |
| 02:56Z | 70 | A new event for the sound and the wiring, `fight-breath`, on the end of bar 69 (cue 70.1); it stays there whatever the Breath's length. | Asked by the wiring helper for line 7's start. |
| 03:10Z | 43, 44 | Poses only, no cue moved: the straight right of 43.3 is drawn back for 3 frames, its contact is held (9039 to 9041) and the arm follows through to 9044; the knee of 44.1 is held (9097 to 9099) and he goes on 14 px east by 9103. | The sheet critic's ask (b): wind-up 3 frames or more, contact held 2, a follow-through. |
| 03:10Z | 44, 45, 49 | The skid to 45.1 leans back 33 to 38 degrees with both shoes ploughing 230 px of the page (9192 to 9211); a second, short plough at 49.1 (9668 to 9688). Sparks at the shoes and dust behind them, none above the ankle; furrow lines for the ground in `fightSkids()`. | The sheet critic's ask (c). |
| 03:10Z | 45 | The hand of 45.2+ is held out at arm's length, open; from 03:40Z the other fist is at his hip. | The sheet critic's ask (d); the low fist stood in front of a shoe on the film frame. |
| 03:21Z | all | The wiring helper has a stand-in table of the film file's old cues against bars: ROUND2 42.1, SPEAR 43.4, ROCKETS 50.1, HIT3 52.4, STAGE2 53.3, GALLOP 55.2, BEAMS3 62.4, VOLLEY 66.1, FALL 70.1, DOWN 12117, ARMS 72.1. | So that what is not the fight's (the old boss acting, rockets, beams) falls near its bar until the boss's answers are on the bars. Corrected 03:36Z: BEAMS3 is 62.4 (11240), not 62.3. |
| 03:30Z | 70 to 71 | The Breath's length is ONE number in the score, the silent beats before bar 70 (`setBreathSilence`), 0 until whoever wires line 7 sets it from the take's marks. Bars 42 to 69 never move; FALL and `fight-breath` stay on the end of bar 69 (12068); only bars 70 and 71 and the end move. | The lead's ruling: H stays a number, the Breath alone grows. |
| 03:30Z | 68 to 70 | Places on the sheet brought to the keys: 68.1 (334, 462), 68.3 and 70.1 (214, 462). | The 02:56Z row: the bore shot puts him 120 px back. |
| 03:36Z | all | Two counts of frames: the fight's own (8868 at 42.1, by the bars) and the film file's. The `...In` functions take the first, the `...At` functions the second, through a clock the wiring helper sets. Every number on this sheet is in the fight's own count. | The wiring helper keeps the file's old numbers under a switch until the length is in a join. |
| 03:45Z | 44, 45, 49 | Dust only: the dust of a plough lives 16 frames, lies on the slab the shoe stood on and is drawn grey-brown; sparks unchanged. | Looked at on a film frame: the dust was under a lifted slab and gone in 6 frames. |
| 03:48Z | 62, 63 | Heights only, no cue moved: over beam 1 (62.4) the lowest of him is 120 px up or more from 11238 to 11242; under beam 2 (63.1) his slide is flatter, 80 px or less at his highest from 11266 to 11276; over beam 3 (63.2+) the lowest of him is 105 px or more from 11307 to 11317. A test holds these. | The boss helper gave the beams' heights; MEASURED on the keys with `fightSpanIn`. |
| 03:50Z | 50 to 52 | Route only: the run under the rockets passes south of pillar 1 between x 520 and 640: 50.4 (327, 480) to 52.1 (704, 460). | The camera helper: pillar 1 hid him from its C3 lens. |
| 03:52Z | 43 to 65 | The arrow's column of 69 cues brought to where his feet are in the keys; craters C2 and C3 moved with them. No cue moved in time. | The sheet and the keys had drifted apart by up to 60 px. |
| 03:54Z | 44 | The knee of 44.1 lands at page (794, 706), 163 px up: the boss's south foreleg knee as its helper measured it. The boss "drops onto its front corner", nose down; the words "drops onto that knee" are out. | The boss helper's measure and its look at 9104; decided by the fight helper. |
| 04:08Z | 43 | Poses only: after the straight right he turns over at one even speed, 12 to 13 degrees a frame (it was 51 in one frame after 9044). | The draft tier drew him double on the fast frame. |
| 04:17Z | all | RULED by the Builder: the fight's clock is hold-and-run. Where the film rests, my layer holds the frame's pose; no figure of mine stands frozen inside a rest. | The wiring helper's question. |
| 04:19Z | 44 | The four fists of 44.2 go down to the helm where it lies after the knee (nose, south cheek twice, crown), and the spin kick of 44.3 on the crown; the boss stays down through the swat of 44.4 and is up over 45.2 to 45.3. Not keyed until the boss helper's next patch is in. | The boss helper's measure of its helm when down. |
| 04:36Z | 43 | Poses only: the straight right has a wind-up over 9033 to 9036 (both hands in, the right fist back with the elbow bent, leaning back 11 to 23 degrees), a drive of 53 px over 9037 to 9039 that stops dead, the contact held 9039 to 9041, and he is thrown 8 px back off the guard by 9043. | The sheet critic on strip 1b, asks (a), (c), (e). |
| 04:36Z | all | A heavy blow's wide flash lives as long as its contact is held (2 to 5 frames), behind the limb, never under 40 px across. It was one frame. | The sheet critic on strip 1b, ask (d). |
| 04:40Z | 44, 52, 53 | Turns only, no cue moved: the spin into 44.3 is one even turn (9147 to 9154); the flip off the blocked side kick of 52.3 is even; he turns the short way to face the cannon of 52.4; he comes onto pillar 4 (53.1) nearly flat. | The Builder's point 3 of 9:25 PM: a fast turn that is not a spin is eased. |
| 04:46Z | 62 | Heights only: over beam 1 the lowest of him is 125 px up or more from 11236 to 11244 (it was 110 and 89 on the last two). | The boss helper: the beam burns to 122 px up through 11244. |
| 04:46Z | 40 to 41, 72 to 82 | RULED by the Builder (9:31 PM MT): line 7, its scream and the power-up lie BEFORE bar 42.1 (the full band enters on 42.1 as he launches); the music cuts to silence at 81.3, ARMS on 81.3, FIRE on 82.1. So "ARMS 72.1" of the 03:21Z row and "The power up follows on 72.1" of row 71.4 are out. Bars 72.1 to 81.2 are OPEN: (Y) a last exchange on bars 72 to 78, or (Z) the track joined from 71.4 to 79.1. My part of the page is c8/fight/out/PAGE-72-81-fight-part.md. | The Builder's correction to the film's order. |
| 04:59Z | 44 | The four fists of 44.2 are keyed on the boss helper's measured points of the helm as it lies: a low right into the nose (9125), two wide hooks into the south cheek from one place of his feet (9132, 9139), a hop and a hammer on the crown (9147), the spin kick on the side of the crown (9154). | The boss helper's patch 2 and its five points. Commit 99f4f36c. |
| 05:13Z | 43 | Places only: the straight right's fist stops 22 px short of the plate's middle (9039, fist at 783, 608); the row given to the boss for its guard is the plate's point, 14 px past the knuckles (797, 608). | Seen from the side lens the glove stood inside the guard plate: the boss's guard seats its plate on the point it is given. Commit f0a83c9d. |
| 05:22Z | 71, 79 to 81 | RULED by the Builder (9:58 PM MT), "(Z)": after film bar 71 the track goes on at bar 79, on the frame bar 72 beat 1 had (12297). Ten beats are the fight's: 79.1 he drops into the wide stance, dust at both shoes; 79.3 he sets (the ground cracks round him: the boss helper's); 80.1 the breath in (the first rocks lift: the boss helper's); 80.3 to 81.2 the hold; 81.2 the spark between his palms (moved from 71.4); ARMS 81.3 (frame 12583). Row 71.4 now reads: he stands over the hole, hands low. The fight is 3,715 frames. No second exchange; the last exchange in bars 72 to 78 ("Y") stays on the fight's page as the next version. | The Builder's ruling. Commit 152c11ac; the sheet's rows of H above this foot are superseded by `python3 fight.py table`. |
| 05:22Z | 67 to 71 | OPEN again (the Builder, 10:04 PM MT), and it moves no frame of the drawing: which TRACK bars play under FILM bars 67 to 71. The sound helper measures two joins (66.4 to 74.1; or 66.4 to 72.1 with 76.4 to 79.1) against the 12 hand blasts and the fall, so that they lie on the loudest bars, 72 to 78. From here "film bars" are the drawing and "track bars" what plays. | Partner's reading of Brandon's sentence on the impactful moments. |
| 05:46Z | 53.2 to 56.1 | The old guard "no foot within 40 px of pillar 4's stump" found his rear shoe inside the stump (4 px from its middle at 55.3). He kneels at (1230, 362) and stands at (1280, 356); boss place 55.3 (1050, 366), 55.4 (1055, 365). No frame moves; every place from 56.2 on is as it was. Commit c9a68779. |
| 05:46Z | 63.1 | The slide under beam 2 is flatter: highest point 61 px (was 78), 32 under the glow's edge (boss helper STATED 93). |
| 05:46Z | 69 to 71 | Sound's working join Z2c (Builder, 05:36Z): film 69, 70, 71 play track 76, 77, 78; the join is at film 69.1 (frame 11954). No drawn frame moves; from 12297 on nothing differs from Z. |
| 06:35Z | 43 | Poses only, no cue moved (local commit 19efcec9): the straight right of 43.3 coils (he turns away and draws in on the last wind-up frame, 9036), he leans into the blow at 9039 with the rear fist cocked up by his tail, the contact is held 9040 and 9041, he is thrown back in the one frame after the hold (9042) and slows, tips back and goes over laid out (9046 to 9049), legs trailing toward the boss; the tuck at 9049 is out. | The sheet critic on strips 1c and 1e: coil and recoil TAKEN at draft; arm and layout A STEP. |
| 06:35Z | 70 to 71 | Film bars 70 and 71 are set on thirteen of the track's 21 hard hits (the sound helper's list): 70.1 knees give, 70.2 chest heaves, 70.2+ crouch, 70.3 off the ground, 70.4 top of the leap, 71.1 lands with dust, 71.1e knees lowest, 71.2 rear shoe set, 71.2+ fore shoe set, 71.3 fists up, 71.3+ fists shut, 71.4 over the hole, 71.4a the hop. No place and no beat moved. There are no blows in these bars: the fight ends 69.4. | The Builder 06:15Z: the track plays there as recorded and the picture answers the hits. |
| 06:35Z | 71 to 81 | (Z) as ruled 04:58Z: the join 71.4 to 79.1, the wide stance on 79.1 with dust at both shoes, breath in on 80.1, the hold 80.3 to 81.2, the spark on 81.2. SEEN at draft for the first time 06:47Z (sheet Z-H 1). (Y) stays as the next version. | The Builder's ruling. |
| 06:48Z | all | The film's frame numbers after 4974 will move when the wiring helper's table stands (198 frames out of the pinball part, a rest lengthened). Every number of the fight on this sheet is the fight's own frame (8868 at 42.1); the bars and beats do not move. | STATED by the Builder 06:41Z. |
| 07:27Z | 46.3 | Place of the fist only, no cue moved (local commit e1e0397a): the hook of 46.3 (9382) lands on the boss's brow, the point the boss helper gave (170 ahead, 20 to its right, 167 up); the hit is at (857, 435), 144 up. The boss answers with its guard mode 'brow'. | The boss helper's with-list of 07:09Z. |
| 07:27Z | 70 to 71 | Poses only, no cue and no hit moved (local commit e1e0397a): the top of the leap (70.4) is open with the feet unlike, the hands of the landing (71.1, 71.1e) and the fists of 71.3 to 71.4 are unlike left and right. | My own reading of sheet Z-H 2 (the arms alike left and right in those poses). |
| 07:27Z | all | As played, with the film-only lengths and the vacuum cut on (the wiring helper, STATED 07:19Z): 42.1 plays on film frame 9236, ARMS on 12951; the fight plays 9236 to 12950. The fight's own frames on this sheet do not change. | The wiring helper. |
| 07:39Z | 43.3 | The flash only, no cue and no pose moved (local commit 1253bc78): the wide flash of the straight right stands 40 px behind the glove as the lens sees it (was 14: from the side lens the arm runs 18 px away from the lens, so its far half stood behind the flash and was drawn pale), and the rays of every wide flash are turned so that the arm that lands lies between two of them. | The sheet critic on strip 1e, (a): the flash behind arm and glove, never along the arm. MEASURED on three draft frames with each flash off in turn (07:35Z). |
| 07:53Z | 71.1, 79.1 | The dust only, no cue moved (local commit af4d3e0b): the dust of the landing (71.1) and of the stance (79.1) is pale and dull (it glowed orange where the ground glows), five puffs a shoe thrown 62 px, 30 frames. | My own reading of sheet Z-H 2. |
| 08:02Z | 43.3 | Poses and the flash, no cue moved (local commit 7828ec70): the turn into the straight right is done by 9037 and 9038 is travel along the blow alone, the fist leading; 9039, 9040 and 9041 are three pictures: he goes on with the boss's plate as it gives (8 px on 9040, 13 on 9041; the boss helper's plate gives 9, 17, 22), presses in behind the fist on 9040 and comes off it on 9041; he is thrown back 22 px and 9 up on 9042 and loses speed from 9043. The wide flash is 70 + 60 x force px in radius, its middle 12 px back from the knuckles and 40 behind the glove, a half on the second held frame and a third on the third; every held contact throws a spray of 8 sparks a frame up and down along the struck face. The flash's size is a TRIAL: it is against the Builder's hit rule for the boss helper (40 px at 1920, 3 frames) until the Builder says which stands. | The sheet critic 07:46Z on sheets 1g, 1g-b, T24; the Builder 12:49 AM MT. |
| 08:37Z | 43.3 | Poses and the flash, no cue moved (local commit 489248d3): a small hot core at the knuckles on 9039 to 9041 (radius 11, 8, 6 px); the sparks of a held contact are thin streaks 6 to 14 px long, 8 born on each held frame and living 2, so they are gone after 9042; the wide flash's heart is gold and its lower rays reach half as far as the upper; the fist travels 8 px inside 9038 with the arm out already; the throw of 9042 starts slowly inside its frame. | The Builder's ruling on strip 1h, 1:29 AM MT; the sheet critic 08:27Z on strip 1h and T24-2. |
| 09:09Z | 43.3 | The flash only, no cue and no pose moved (local commit 66e0f7c4): the core and the streaks of a held punch are counted from the knuckles as they are drawn (25 px past the wrist along the blow, 6 px up), not from the row of the blow, where they stood on the back of the glove (my own first draw of 489248d3, never sent). | The Builder's ruling on strip 1h, points 1 and 4. Taken at draft by the sheet critic on strip 1i except the core (a step). |
| 09:24Z | 43.3, 44.1 | No cue moved (local commit 8194712e). 43.3: the core is a splat flat against the plate (9, 4.5, 3 px; white, yellow, orange) between fist and plate; streaks are born on 9039 and 9040 only, the lower ones toward the lens; the arm comes back over 9042 to 9044 elbow first; the star's gold is deeper, its rays toward him half as long. 44.1: he comes down 44 px south of the joint's own line, before the foreleg's plate as a south lens sees it. New file calls.ts: the 37 contacts as rows by bar for the boss helper. | The sheet critic on strip 1i, asks (a) to (e), coded and not yet judged; the Builder's point 2 of 1:55 AM MT on the knee; the boss helper's ask of 09:20Z. |
| 09:44Z | 43.3, 44.1, 69.3 | (local commit dd52ebff). 43.3: the core stands before the glove and the plate, its flat side 3 px past the knuckles, half as deep as wide, no spike back along the arm (in 8194712e it was told at its own depth and nothing was lit on 9039: my fault, seen on my own draw). 44.1: he comes down 60 px south of the joint's line (was 44); the held contact is three pictures (3 and 5 px east on 9098 and 9099); follow-through 8 px east (was 14). 69.3: the boss's place is (829, 544) (was (806, 520)): the fall the film keeps has him there (MEASURED by the boss helper); no bar moved. | My own reading of strips 1j and 2b; the boss helper's fact 2 of 09:40Z. |
| 09:57Z | 44.1 | The pose only (local commit 356a971c): the knee leads him (the body tipped back 10 degrees, hips forward, the shin folded under the thigh). | My own reading of strip 2c. Not yet judged. |
| 10:35Z | 43.3, 43.4, 44.1 | No cue moved; UNCOMMITTED in the worktree on 356a971c (tests of my files green, no commit until the critic has the strips). 43.3: he stays ON the plate for six frames, 9039 to 9044 (the fist rides it 0.4, 0.8, 4, 6 and 6.5 px as the boss helper's plate of 0b27b352 holds and then tips), each frame its own picture, and is thrown on 9045, the frame the plate springs back; the arm comes back over 9045 to 9049. 43.4: in the tuck at the spear (9066 to 9070) the fists go over his back and under his chest, off the card. 44.1: the knee drawn again (thigh and shin at about 75 degrees, the knee's point leading, the shoe tucked under, the other leg stretched back, the body leaning back 24 degrees, both fists behind him); the knee is up from 9095 and 46 and 24 px short of the joint on 9095 and 9096; held 9097 to 9099; he leaves the boss on 9100; the knee's flash is 42 px of the page across on 9097, half on 9098, none after. | The Builder 3:08 AM MT ("he stays ON the plate while it tips away and leaves on the frame it springs back"); the sheet critic 10:22Z on strip 2e-a (not taken: "no knee in the picture at all") and digest 274 (fists before his body on 9066 to 9070). Not yet judged. |
| 12:07Z | 43.3, 44.1 | No cue moved. Local commit 29bb76a6 (fx.ts only: the film-only cards of sparks, streaks, cores and dust are made at the first film frame that draws one, so the page makes 28 cards as before and the boss warm-up test is green; no film pixel differs on 9039 and 9041). UNCOMMITTED on it: 43.3 the shove 9039 to 9044 leans 4 degrees further a frame from the contact on, he rides the plate 0.5, 6.5, 12.5, 18.5, 24.5 px of the page (the boss helper's plate gives 12.5, 13, 19, 25, 31, 37); rear leg with a knee, front leg drawn from body to shoe, rear arm 23 to 26 of 43; 9045 he is struck (one picture: tipped 61 degrees back in the frame to 24 past upright, struck arm flung up, legs toward the boss, 40 px back) with one small burst of one frame on the plate (radius 9, behind a switch); 9046 to 9068 the roll never stops (18, 16, 14, 13, 12 then 11.4 degrees a frame to the tuck of 43.4), no two limbs within 25 degrees, the struck fist lags. 44.1 arms only: rear arm straight back and level (28), near arm thrown up off the card's front edge; the stretched leg no longer drawn longer than it is. | The sheet critic 11:24Z on strip 1l ("9039 to 9044 as a shove: TAKEN AT DRAFT"; the throw "A STEP"); strips 1m, 1m-w sent to the critic 12:01Z, not yet judged. The knee's arms: my own reading, not yet drawn. |
