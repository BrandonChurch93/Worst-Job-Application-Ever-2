# Track map of the judged cut, and the first cue sheet of the fight

From the FIGHT PLAN JUDGE to the lead (/root), December 4, 2026, about 1:00 AM Mountain Time. It belongs to the judged fight plan and is to be passed to the builders.

Labels: MEASURED = a script printed it on my machine. STATED = taken from a document or a person. UNKNOWN = not tested. I cannot hear: nothing here says how anything sounds.

## 1. The source

- His track: 5,585,664 bytes, sha256 eeed4fa8c00e6a4b26129b3a4c520377ce9b9f3afe69c77d99944acb6772d1d4, decoded to 7,697,744 sample frames at 44.1 kHz (174.552 s). MEASURED.
- 125.985 BPM, four beats a bar, one bar 1.904995 s, one beat 0.476249 s, bar 1 beat 1 at 0.255024 s, 91 bars, tail 0.942 s. Grid fit 2.08 ms RMS. MEASURED; it agrees with the sound builder's map (STATED).

## 2. The judged cut: 55 bars

| | |
|---|---|
| Bars kept, in order | Source 1 to 8; source 46 to 81; ONE added bar of silence; source 82 to 91 |
| Bars left out | Source 9 to 45 |
| Length | 55 bars = 104.775 s of bars; 105.9722 s as a file (0.255 s before bar 1, 0.942 s tail). MEASURED |
| Joins | ONE, at the line of running bar 9 (source 8 into source 46), cut track 15.495 s. A 20 ms linear crossfade over 15.465 to 15.485 s, ending 10 ms before the line |
| Added silence | Running bar 45: 84,010 samples of zeros (1.905 s) set in at 84.015 s of the 54-bar file, 60 ms before 82.1, inside the track's own digital silence. Cut track 84.075 to 85.980 s |
| Longest stretch without a join | Source 46 to 91: 46 bars, 87.6 s |
| Running bar to source bar | Running 1 to 8 = source 1 to 8. Running 9 to 44 = source 46 to 81 (add 37). Running 45 = the added silence. Running 46 to 55 = source 82 to 91 (add 36) |
| Time of running bar r, beat b | 0.255024 + (r - 1) x 1.904995 + (b - 1) x 0.476249 s of the cut track |
| The lay in the film | First sample of the cut track at film second 108.858. Then source 5.1 falls on the frame where the page breaks today (film 116.733, MEASURED on Preview 55) and bar 1.1 at film 109.113, on the tick within about 0.1 s |
| The fixed part begins | On bar line 56: cut track 105.030 s, film 213.888 s, played 12833 (today 12600; 233 played frames later) |

Gates (MEASURED on my cut, sha256 6f67e84c698b2a2bbaf1bedca9dde99bf228774b1551090217075ee63318b45f; the file stays on my machine):

- The 54 sounding bars, made by the skill's arranger and mapped again: 54 bars, 0 mismatches against the source. Seam step 0.228 against 0.198 nearby.
- The 55-bar file mapped on the source grid: bar count closes (0.255 + 55 bars + 0.942 = 105.9722 s). The samples within 20 ms on both sides of the set-in point are zero (largest value 0.00003); running bar 45 reads -112 dB.
- UNKNOWN: how the join and the added bar sound, and the click track. A person should hear the cut track from 12.5 to 18.5 s and from 80 to 88 s.

The recipe, for the sound builder (two steps):

1. With the beat-sync skill: `arrange.py MAP.json --jumps 9:46`. In sample frames of the decoded source: 0 to 682,006; a crossfade of 882 samples (682,006 to 682,888 fading out, with 3,790,386 to 3,791,268 fading in); then 3,791,268 to the end. Output 4,589,364 samples (104.0672 s). Check the anchor first: the first sample over 0.1 of full scale is index 1,016.
2. Set 84,010 samples of zeros into that output at sample index 3,705,053. Output 4,673,374 samples (105.9722 s). No normalizing, no fades, no time stretch.

Three whole-bar variants that are ready if the lead or Brandon asks, none of them made silently: without source bars 1 to 4 (51 bars, the track starts on the page break); without the added bar (54 bars); without source bars 86 and 87 (53 bars, a second join after 85 into 88).

## 3. The bars of the cut

Eighths as my map reads them. The sound builder's sheet of sixteenths (STATED) shows more hits in the loud bars; where the two differ the cue sheet says so.

| Running bar | Source bar | Cut track s | Scene s (from the tick) | Film s | Played frame | Eighths (K kick, S snare, X both, h light hit, k soft low, . nothing new) | Level dB |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 0.255 | 0.00 | 109.11 | 6547 | h. .. .. .. | -22.8 |
| 2 | 2 | 2.160 | 1.90 | 111.02 | 6661 | .. .. .. hh | -23.0 |
| 3 | 3 | 4.065 | 3.81 | 112.92 | 6775 | hh .. .. .k | -21.5 |
| 4 | 4 | 5.970 | 5.71 | 114.83 | 6890 | h. k. h. h. | -16.2 |
| 5 | 5 | 7.875 | 7.62 | 116.73 | 7004 | h. .. .. .. | -22.4 |
| 6 | 6 | 9.780 | 9.52 | 118.64 | 7118 | .. .. .. hh | -23.0 |
| 7 | 7 | 11.685 | 11.43 | 120.54 | 7233 | h. .h .. .. | -15.6 |
| 8 | 8 | 13.590 | 13.33 | 122.45 | 7347 | h. .. .. h. | -22.8 |
| 9 | 46 | 15.495 | 15.24 | 124.35 | 7461 | KK .K h. KK | -16.6 |
| 10 | 47 | 17.400 | 17.14 | 126.26 | 7575 | K. .K h. K. | -16.0 |
| 11 | 48 | 19.305 | 19.05 | 128.16 | 7690 | KK KK h. KK | -15.8 |
| 12 | 49 | 21.210 | 20.95 | 130.07 | 7804 | K. hK hK KK | -14.5 |
| 13 | 50 | 23.115 | 22.86 | 131.97 | 7918 | KK KK h. KK | -16.0 |
| 14 | 51 | 25.020 | 24.76 | 133.88 | 8033 | K. .K S. K. | -15.4 |
| 15 | 52 | 26.925 | 26.67 | 135.78 | 8147 | KK KK h. K. | -15.6 |
| 16 | 53 | 28.830 | 28.57 | 137.69 | 8261 | S. .X .. .. | -24.1 |
| 17 | 54 | 30.735 | 30.48 | 139.59 | 8376 | Kh .. .. .. | -18.4 |
| 18 | 55 | 32.640 | 32.38 | 141.50 | 8490 | .. .. XK Kh | -17.7 |
| 19 | 56 | 34.545 | 34.29 | 143.40 | 8604 | KK .. .. .. | -18.5 |
| 20 | 57 | 36.450 | 36.19 | 145.31 | 8718 | h. h. h. S. | -19.6 |
| 21 | 58 | 38.355 | 38.10 | 147.21 | 8833 | kh .. .. .. | -18.6 |
| 22 | 59 | 40.260 | 40.00 | 149.12 | 8947 | .. .. Xh hh | -18.0 |
| 23 | 60 | 42.165 | 41.91 | 151.02 | 9061 | hh .. .K hh | -15.2 |
| 24 | 61 | 44.070 | 43.81 | 152.93 | 9176 | h. hh S. .. | -18.5 |
| 25 | 62 | 45.975 | 45.72 | 154.83 | 9290 | KK .. .K KK | -13.7 |
| 26 | 63 | 47.880 | 47.62 | 156.74 | 9404 | .. .K SK hK | -15.8 |
| 27 | 64 | 49.785 | 49.53 | 158.64 | 9519 | KK .. hK hK | -15.8 |
| 28 | 65 | 51.690 | 51.43 | 160.55 | 9633 | K. .K hK KK | -15.6 |
| 29 | 66 | 53.595 | 53.34 | 162.45 | 9747 | KK .. SK KK | -15.3 |
| 30 | 67 | 55.500 | 55.24 | 164.36 | 9861 | K. .K SK hK | -15.4 |
| 31 | 68 | 57.405 | 57.15 | 166.26 | 9976 | KK .K SK KK | -14.8 |
| 32 | 69 | 59.310 | 59.05 | 168.17 | 10090 | K. .K hK S. | -16.0 |
| 33 | 70 | 61.215 | 60.96 | 170.07 | 10204 | .. .. .. .. | -24.9 |
| 34 | 71 | 63.120 | 62.86 | 171.98 | 10319 | .. .. .. S. | -22.3 |
| 35 | 72 | 65.025 | 64.77 | 173.88 | 10433 | X. SK h. hK | -14.5 |
| 36 | 73 | 66.930 | 66.67 | 175.79 | 10547 | S. SK S. SK | -14.1 |
| 37 | 74 | 68.835 | 68.58 | 177.69 | 10662 | S. SK h. SK | -14.8 |
| 38 | 75 | 70.740 | 70.48 | 179.60 | 10776 | h. hK .. Sh | -13.9 |
| 39 | 76 | 72.645 | 72.39 | 181.50 | 10890 | h. SK .. SK | -14.7 |
| 40 | 77 | 74.550 | 74.29 | 183.41 | 11004 | h. hK S. .K | -14.1 |
| 41 | 78 | 76.455 | 76.20 | 185.31 | 11119 | h. K. hh hK | -14.4 |
| 42 | 79 | 78.360 | 78.10 | 187.22 | 11233 | S. .. .. .. | -23.2 |
| 43 | 80 | 80.265 | 80.01 | 189.12 | 11347 | KK .. .. .. | -22.4 |
| 44 | 81 | 82.170 | 81.91 | 191.03 | 11462 | .. .. .. .. | -57.2 |
| 45 | added silence | 84.075 | 83.82 | 192.93 | 11576 | .. .. .. .. | -112.2 |
| 46 | 82 | 85.980 | 85.72 | 194.84 | 11690 | KK .. .K KK | -17.7 |
| 47 | 83 | 87.885 | 87.63 | 196.74 | 11805 | S. .. .K .. | -16.5 |
| 48 | 84 | 89.790 | 89.53 | 198.65 | 11919 | KK .. S. KK | -15.0 |
| 49 | 85 | 91.695 | 91.44 | 200.55 | 12033 | hK KK S. h. | -16.9 |
| 50 | 86 | 93.600 | 93.34 | 202.46 | 12147 | KK .. S. KK | -16.2 |
| 51 | 87 | 95.505 | 95.25 | 204.36 | 12262 | KK KK S. h. | -15.2 |
| 52 | 88 | 97.410 | 97.15 | 206.27 | 12376 | KK .. S. KK | -16.3 |
| 53 | 89 | 99.315 | 99.06 | 208.17 | 12490 | hK KK S. h. | -16.9 |
| 54 | 90 | 101.220 | 100.96 | 210.08 | 12605 | KK .K SK KK | -14.4 |
| 55 | 91 | 103.125 | 102.87 | 211.98 | 12719 | KK KK S. h. | -15.1 |

## 4. The first cue sheet, in bars and beats of the cut

Written in running bars. Compiled and linted with the skill against the map of the 55-bar cut: 118 cues, 0 mismatches, 8 captions, 0 warnings (MEASURED). Frames are frames of the cut track at 60 a second, counted from its first sample; add 6531 for the played frame of the film in the lay above (108.858 s x 60).

How to read "Expects": "any" claims a hit on that eighth and the map has one. "quiet" claims that nothing new starts there, and the map agrees. "none" (7 cues: 25.3, 38.3, 39.3, 40.4, 42.3, 42.4, 44.2) marks a beat where the sound builder's sheet of sixteenths shows a hit (STATED) and my own onset check on the decoded file shows one (MEASURED: onset strength 0.5 to 0.9 of the track's 99.5th percentile at each, against 0.15 on the empty 70.1), but my eighth-note map stays under its threshold. These seven should be checked by the sound builder before a blow is set on them.

Scenes: 1 omen, 2 entrance, 3 round one, 4 the walk up and the waking, 5 round two, 6 the false win, 7 the frenzy, 8 the hush, 9 the finish. This is a first sheet: one cue for every blow and turn of the beat table; lens changes and sound cues are for the builders to add under the same rule, nothing between the hits.

### Cues


| Scene | At | Seconds | Frame | Expects | Found | What happens |
|---|---|---|---|---|---|---|
| 1 | 1.1 | 0.255 | 15 | any | hat | He ticks "I am not a robot" |
| 1 | 2.4 | 3.589 | 215 | any | hat | A second thud, and a third on 3.1 |
| 1 | 3.1 | 4.065 | 243 | any | hat | Third thud; the crack runs out from under Submit |
| 1 | 4.1 | 5.970 | 358 | any | hat | He ignores the warning and crosses the page to the Submit button, as today. |
| 2 | 5.1 | 7.875 | 472 | any | hat | His point touches the button |
| 2 | 6.4 | 11.209 | 672 | any | hat | Pillars, glass panes and the four corner guns come up |
| 2 | 7.1 | 11.685 | 701 | any | hat | The machine builds itself round the risen button and unfolds: legs, wings, back cannon (the cannon locks on 7. |
| 2 | 7.2+ | 12.399 | 743 | any | hat | The back cannon locks |
| 2 | 8.1 | 13.590 | 815 | any | hat | It roars |
| 2 | 8.4 | 15.019 | 901 | any | hat | He goes |
| 3 | 9.1 | 15.495 | 929 | any | kick | Its guns open up and stitch rows of pits toward him |
| 3 | 9.3 | 16.447 | 986 | any | hat | He stops dead a hair from a bullet row, then darts |
| 3 | 10.1 | 17.400 | 1043 | any | kick | Under the hull, between the legs, up over the deck |
| 3 | 10.2+ | 18.114 | 1086 | any | kick | He clicks |
| 3 | 10.3 | 18.352 | 1101 | any | hat | A glass arc snaps shut over the button under his point and flings him off |
| 3 | 10.4 | 18.829 | 1129 | any | kick | Leg swipe bats him to the floor |
| 3 | 11.1 | 19.305 | 1158 | any | kick | Twelve red target marks bloom on the floor round him |
| 3 | 11.3 | 20.257 | 1215 | any | hat | He looks at the marks |
| 3 | 11.4 | 20.734 | 1244 | any | kick | Rockets land: craters |
| 3 | 12.1 | 21.210 | 1272 | any | kick | He sees that the marks follow him |
| 3 | 12.3 | 22.162 | 1329 | any | hat | Rockets 1 and 2 land on its own hull |
| 3 | 12.4 | 22.639 | 1358 | any | kick | Rockets 3 and 4: dents, stagger, hot eye |
| 3 | 13.1 | 23.115 | 1386 | any | kick | It rears in rage |
| 3 | 13.3 | 24.067 | 1444 | any | hat | A glass pane bursts |
| 3 | 14.2+ | 25.734 | 1544 | any | kick | The beam catches his tail |
| 3 | 14.3 | 25.972 | 1558 | any | snare | He skips over a slab |
| 3 | 15.1 | 26.925 | 1615 | any | kick | It rears and drops both forelegs: the ring lifts the slabs and throws him into the air |
| 3 | 15.3 | 27.877 | 1672 | any | hat | He hangs at the top of the throw |
| 3 | 16.1 | 28.830 | 1729 | any | snare | A leg bats him out of the air |
| 3 | 16.2+ | 29.544 | 1772 | any | kick and snare | Through the foot of a pillar |
| 3 | 16.3 | 29.782 | 1786 | quiet | nothing new | Nothing moves |
| 4 | 17.1 | 30.735 | 1844 | any | kick | Its foot comes down beside the pillar |
| 4 | 18.3 | 33.592 | 2015 | any | kick and snare | Two more steps, on beats 3 and 4 |
| 4 | 18.4 | 34.069 | 2044 | any | kick | Second step; the shadow covers him |
| 4 | 19.1 | 34.545 | 2072 | any | kick | It stops over him and lowers its eye to look |
| 4 | 20.1 | 36.450 | 2186 | any | hat | It lifts one foreleg, slowly, the spear point over him |
| 4 | 20.4 | 37.879 | 2272 | any | snare | The x turns red |
| 4 | 21.1 | 38.355 | 2301 | any | soft low hit | The foreleg comes down to end it |
| 4 | 22.3 | 41.212 | 2472 | any | kick and snare | The dust clears: the spear point stands a finger above him |
| 4 | 22.4 | 41.689 | 2501 | any | hat | Second arm: he shoves the spear up |
| 4 | 23.1 | 42.165 | 2529 | any | hat | The scream starts |
| 4 | 23.3+ | 43.356 | 2601 | any | kick | The machine is driven back a step |
| 4 | 24.1 | 44.070 | 2644 | any | hat | The fire climbs in a column into the cloud; lightning; his cracks glow gold |
| 4 | 24.3 | 45.022 | 2701 | any | snare | He sinks into the crouch |
| 5 | 25.1 | 45.975 | 2758 | any | kick | He is gone from the crouch: a flying uppercut under the helm lifts the front of the hull off its forelegs. |
| 5 | 25.3 | 46.927 | 2815 | none | nothing new | It answers at once: a foreleg swat |
| 5 | 26.2+ | 48.594 | 2915 | any | kick | He is back in the air: a flying side kick into the eye (hot eye), then on beats 3 and 4 a flurry of four on th |
| 5 | 26.3 | 48.832 | 2929 | any | snare | Flurry: blows 1 and 2 |
| 5 | 26.4 | 49.309 | 2958 | any | hat | Flurry: blows 3 and 4 |
| 5 | 27.1 | 49.785 | 2987 | any | kick | A helm butt throws him back; on beat 3 a wing swats him out of the air through a glass pane. |
| 5 | 27.3 | 50.737 | 3044 | any | hat | Wing swat: through the glass pane |
| 5 | 28.1 | 51.690 | 3101 | any | kick | He skids out of the glass |
| 5 | 28.3 | 52.642 | 3158 | any | hat | Rockets: he runs, then flies the slalom |
| 5 | 29.1 | 53.595 | 3215 | any | kick | He bursts out of the smoke flying low, afterimages behind him, and puts three hand blasts into a knee joint |
| 5 | 29.3 | 54.547 | 3272 | any | snare | The knee gives |
| 5 | 30.1 | 55.500 | 3329 | any | kick | A heel drop dents its deck |
| 5 | 30.3 | 56.452 | 3387 | any | snare | Stamps 1 and 2 |
| 5 | 30.4 | 56.929 | 3415 | any | hat | Stamps 3 and 4: pinned |
| 5 | 31.1 | 57.405 | 3444 | any | kick | Under the foot he gets his hands on it and lifts; on beat 3 he throws the leg off |
| 5 | 31.3 | 58.357 | 3501 | any | snare | He throws the leg off |
| 5 | 32.1 | 59.310 | 3558 | any | kick | He lands on its deck, on the glass over the button, and takes the back cannon at its pivot |
| 5 | 32.3 | 60.262 | 3615 | any | hat | He heaves at the cannon |
| 5 | 32.4 | 60.739 | 3644 | any | snare | Four coil ribs snap; the cannon comes away |
| 6 | 33.1 | 61.215 | 3672 | quiet | nothing new | The machine sags |
| 6 | 34.1 | 63.120 | 3787 | quiet | nothing new | His point comes down toward the glass over the button, slowly |
| 6 | 34.4 | 64.549 | 3872 | any | snare | Under the glass the core turns white |
| 7 | 35.1 | 65.025 | 3901 | any | kick and snare | SECOND FORM |
| 7 | 35.2 | 65.501 | 3930 | any | snare | Bore 1 opens: the bolt hits him |
| 7 | 35.3 | 65.977 | 3958 | any | hat | Bore 2: he twists past |
| 7 | 35.4 | 66.454 | 3987 | any | hat | Bore 3: he bats the bolt away |
| 7 | 36.1 | 66.930 | 4015 | any | snare | He rights himself in the air and dives; it charges along the ground |
| 7 | 36.2 | 67.406 | 4044 | any | snare | Blow |
| 7 | 36.3 | 67.882 | 4072 | any | snare | Block |
| 7 | 36.4 | 68.359 | 4101 | any | snare | Blow; a pillar breaks |
| 7 | 37.1 | 68.835 | 4130 | any | snare | Three beams from the open bores |
| 7 | 37.2 | 69.311 | 4158 | any | snare | He slips the second beam |
| 7 | 37.3 | 69.787 | 4187 | any | hat | The third beam takes him |
| 7 | 38.1 | 70.740 | 4244 | any | hat | He comes back up the line of fire in a spiral, beating the bolts aside with a hand blast on each beat; on beat |
| 7 | 38.2 | 71.216 | 4272 | any | hat | Hand blast |
| 7 | 38.3 | 71.692 | 4301 | none | nothing new | Hammer blow on the helm |
| 7 | 38.4 | 72.169 | 4330 | any | snare | On the deck: the reach for the bare button |
| 7 | 39.1 | 72.645 | 4358 | any | hat | A leg stabs down between his hand and the button |
| 7 | 39.2 | 73.121 | 4387 | any | snare | Swipe |
| 7 | 39.3 | 73.597 | 4415 | none | nothing new | Stab |
| 7 | 39.4 | 74.074 | 4444 | any | snare | Low stab lifts him |
| 7 | 40.3 | 75.502 | 4530 | any | snare | Both go all in on the same beat: his straight right into the eye, its foreleg into him |
| 7 | 40.4 | 75.979 | 4558 | none | nothing new | Both driven apart |
| 7 | 41.1 | 76.455 | 4587 | any | hat | He lands in a skid, spent, arms hanging |
| 7 | 41.3 | 77.407 | 4644 | any | hat | He blocks the charge |
| 7 | 41.4 | 77.884 | 4673 | any | hat | Backhand |
| 8 | 42.1 | 78.360 | 4701 | any | snare | He comes down on his back at the left edge of the arena |
| 8 | 42.3 | 79.312 | 4758 | none | nothing new | Step |
| 8 | 42.4 | 79.789 | 4787 | none | nothing new | Step |
| 8 | 43.1 | 80.265 | 4815 | any | kick | It plants all four feet and braces |
| 8 | 44.1 | 82.170 | 4930 | quiet | nothing new | His hand closes (on the soft hit of 81.1+) |
| 8 | 44.2 | 82.646 | 4958 | none | nothing new | A knee under him |
| 8 | 44.3 | 83.122 | 4987 | quiet | nothing new | He stands as the sound goes out |
| 8 | 45.1 | 84.075 | 5044 | quiet | nothing new | His hands come together |
| 9 | 46.1 | 85.980 | 5158 | any | kick | Both fire |
| 9 | 46.3+ | 87.170 | 5230 | any | kick | The three beams braid into one |
| 9 | 47.1 | 87.885 | 5273 | any | snare | He is pushed back, both shoes cutting grooves, the ball a body length from his hands |
| 9 | 48.1 | 89.790 | 5387 | any | kick | He plants his back foot |
| 9 | 48.4 | 91.219 | 5473 | any | kick | He shoves the ball back to the middle |
| 9 | 49.1 | 91.695 | 5501 | any | hat | The ball runs on toward the machine |
| 9 | 49.3 | 92.647 | 5558 | any | snare | The machine plants a foreleg into the beam |
| 9 | 50.1 | 93.600 | 5615 | any | kick | The machine walks into the beam: a step on beat 1, a step on beat 3, two on beat 4 |
| 9 | 50.3 | 94.552 | 5673 | any | snare | Second step into the beam |
| 9 | 50.4 | 95.029 | 5701 | any | kick | Third and fourth step; his beam thins |
| 9 | 51.1 | 95.505 | 5730 | any | kick | Without a sound he leaves the ground: the fly pose, his whole body behind his two hands, the gold fire turned  |
| 9 | 51.3 | 96.457 | 5787 | any | snare | The ball goes into the core: white-out |
| 9 | 52.1 | 97.410 | 5844 | any | kick | The blast carries the machine backward up the furrow, upright, legs gouging, breaking as it goes: the first br |
| 9 | 52.4 | 98.839 | 5930 | any | kick | Second break |
| 9 | 53.1 | 99.315 | 5958 | any | hat | The third break on 89.1, the fourth on 89.2 |
| 9 | 53.2 | 99.791 | 5987 | any | kick | Fourth break |
| 9 | 53.3 | 100.267 | 6016 | any | snare | Legs and plating fall behind |
| 9 | 54.1 | 101.220 | 6073 | any | kick | The fifth break: the hull bursts |
| 9 | 55.1 | 103.125 | 6187 | any | kick | The last pieces land |
| 9 | 55.3 | 104.077 | 6244 | any | snare | The last pieces land on beats 1 and 2 |

### Captions (the words on screen)

| Scene | In | Out | Seconds | Text |
|---|---|---|---|---|
| 1 | 1.2 | 2.4 | 0.731 to 3.589 | Security flags this as unusual activity. |
| 2 | 5.2 | 6.4 | 8.351 to 11.209 | Two-factor authentication engages! |
| 4 | 17.2 | 18.3 | 31.211 to 33.592 | The applicant has nothing left. |
| 4 | 19.2 | 21.1 | 35.021 to 38.355 | They consider closing the Chrome tab. |
| 4 | 21.2 | 22.3 | 38.831 to 41.212 | But then they remember their... |
| 4 | 23.1 | 25.1 | 42.165 to 45.975 | STUUUUUDENT LOOOOOOOOOOAAAAAAANS!!!! |
| 8 | 45.1 | 46.1 | 84.075 to 85.980 | I HAAAAVE... |
| 9 | 46.1 | 49.4 | 85.980 to 93.124 | TEN YEEEEARS OF EXPERIEEEEEEEENCE |
