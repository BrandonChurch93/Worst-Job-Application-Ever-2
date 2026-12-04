# Map of the boss fight track: facts only

From the sound helper (b_sound_builder), for the fight planners and their judge, by ORDER 677 item 6. Clock read 07:26Z December 4, 2026 (12:26 AM MT).

Labels: MEASURED = a script printed it. STATED = taken from a document or a person. ESTIMATE = reckoned, no take under it. UNKNOWN = not tested. A model cannot hear: nothing here says how anything sounds. Section names and the words build, drop and gap are mine, read from levels and bands, not from hearing.

All times are seconds of the track itself. Frames at 60 a second: seconds x 60. One bar is 114.30 frames, one beat 28.575 frames, one eighth 14.29, one sixteenth 7.14. A place is written bar.beat, so 62.1 is beat 1 of bar 62.

## 1. The file (MEASURED)

| | |
|---|---|
| File | Worst-Job-Boss-Audio.mp3, asset 3b521aee-1e44-44ae-bc94-a3838d472792 |
| Size, length | 5,585,664 bytes, 174.552 s, mp3, 48 kHz stereo, 256 kb/s |
| sha256 | eeed4fa8c00e6a4b26129b3a4c520377ce9b9f3afe69c77d99944acb6772d1d4 |
| Anchor | first mono sample over 0.1 of full scale: sample 1016 at 44.1 kHz, sample 1108 at 48 kHz |
| Loudness | STATED by Partner: -12.9 LUFS, true peak -0.5 dBTP, range 3.8 LU |

## 2. Tempo and grid (MEASURED)

- Tempo 125.985 BPM, constant from the first bar to the last (skill fit: 2.08 ms RMS, 5.45 ms worst, no drift, on 45 onsets over 6 kHz). My own check, a comb of eighth notes laid over the whole file: score 2.59 at 125.985 BPM, 2.10 at 126.00, 0.68 at 126.05 and 0.48 at 126.89, which is the score of any wrong tempo.
- 4 beats to the bar. One beat 0.476249 s (28.57 frames at 60 a second, 14.29 at 30). One bar 1.904995 s. One eighth 0.2381 s (14.29 frames at 60). One sixteenth 0.1191 s (7.14 frames at 60).
- Bar 1 begins at 0.255024 s. One hit before it at 0.017 s. 91 bars end at 173.610 s; the tail is 0.942 s of silence.
- Time of bar N, beat b: 0.255024 + (N - 1) x 1.904995 + (b - 1) x 0.476249 s.
- The bar lines are confirmed three more times by the track itself: the full band comes back out of a stop at 45.97 s (bar line 25 at 45.975), at 101.21 s (bar line 54 at 101.220) and out of digital silence at 154.56 s (bar line 82 at 154.560), each read on a 10 ms scale.
- The grid holds sixteenths: 721 strong onsets were found on the sixteenth grid, 438 on eighths and 283 on the sixteenths between; they sit 9.1 ms RMS about a median of -2.7 ms from the grid (read on a 2.5 ms scale).

### Gates of the skill, as printed

| Gate | Result |
|---|---|
| tracker_agreement | FAIL as printed: librosa 125.985, essentia 126.891 BPM, fit 125.9846. Essentia's own beats sit 2.4 ms from the grid, and the comb above rules 126.89 out, so I use the fit; the gate stays red in map.json |
| grid_residual_ms | pass (2.08 RMS, 5.45 worst, drift 0.0) |
| hits_detected | pass as printed, but thin: its snare class has a margin of 0.04 dB and its kick class -6.84 dB; it named every section before bar 74 "intro". Its cells are not fit for linting this track. See section 5 |
| bar_count_closes | pass (0.255 + 91 bars + 0.942 = 174.552 s) |
| click_track_by_ear | UNKNOWN: a person listens to click.wav at the start, the middle and the end |
| recording_check | UNKNOWN until a recording is measured |

## 3. Sections (MEASURED; the names are mine, from the bands, not from hearing)

Level = mean level of the bars against bars 72 to 78, the loudest section (0 dB = -14.3 dBFS RMS). Voice band = the same in 300 to 3400 Hz, where a voice has to be understood (0 dB = -22.0 dBFS).

| Bars | From | To | Length | Name | Level | Voice band | What the bands show |
|---|---|---|---|---|---|---|---|
| 1 to 8 | 0.255 | 15.495 | 15.24 s | intro with stops | -4.8 dB | -3.2 dB | low band on 3.2 sixteenths a bar; bars 1, 2, 5, 6, 8 sparse; bars 4 and 7 full |
| 9 to 16 | 15.495 | 30.735 | 15.24 s | riff 1 | -2.3 dB | -0.7 dB | low band enters at 9.1; mid band strongest on beat 3; bar 16 sparse |
| 17 to 24 | 30.735 | 45.975 | 15.24 s | riff 2 | -1.4 dB | -1.7 dB | mid band on beats 1, 3 and 4; stop from 24.3 (0.73 s) |
| 25 to 32 | 45.975 | 61.215 | 15.24 s | half time 1 | -2.0 dB | -1.7 dB | mid band strongest on beat 3; 25.1 follows the stop |
| 33 to 39 | 61.215 | 74.550 | 13.33 s | four on the beat 1 | -1.3 dB | +1.2 dB | mid band onset on every beat; 7 bars; bar 39 a fill |
| 40 to 41 | 74.550 | 78.360 | 3.81 s | break | -5.8 dB | +0.6 dB | no low band at all; bar 40 one onset then a held sound; bar 41 quiet, pickup at 41.4 |
| 42 to 45 | 78.360 | 85.980 | 7.62 s | intro figure again | -2.1 dB | -2.7 dB | 42.1 full band; bar 44 dense; bar 45 sparse, pickup at 45.4 |
| 46 to 53 | 85.980 | 101.220 | 15.24 s | riff 2 again | -0.7 dB | -1.3 dB | as bars 17 to 24; the low band rests on beat 3 of bars 46, 48, 50, 52; stop from 53.3 (0.77 s) |
| 54 to 61 | 101.220 | 116.460 | 15.24 s | breakdown | -2.2 dB | -1.0 dB | 54.1 the hardest onset after a stop; low band on 3.2 sixteenths a bar; bars 54, 56, 58 with 8 dB less over 6 kHz than their neighbours; bar 57 without low band; bar 61 a run of sixteenths then nothing new after beat 3 |
| 62 to 69 | 116.460 | 131.700 | 15.24 s | half time 2 | -0.6 dB | +0.2 dB | 62.1 the heaviest first beat before bar 82; mid band strongest on beat 3; 69.4 a run of four sixteenths |
| 70 to 71 | 131.700 | 135.510 | 3.81 s | held sound | -8.6 dB | -1.9 dB | no onset in bar 70 at all, no low band; pickup at 71.4 |
| 72 to 78 | 135.510 | 148.845 | 13.33 s | four on the beat 2 | -0.0 dB | +0.0 dB | the loudest section; mid band onset on every beat; 7 bars |
| 79 to 81 | 148.845 | 154.560 | 5.71 s | hold and silence | -7.8 dB | -4.4 dB | 79.1 one onset, no low band; 80.1 one full hit that dies away; digital silence from 81.3 to 82.1 (0.94 s) |
| 82 to 91 | 154.560 | 173.610 | 19.05 s | last section | -0.7 dB | +0.8 dB | 82.1 the largest jump of the track; phrases of 2 bars; last hit 91.3, cut off at 173.61 s |

STATED by the listening model on the whole file (one ask): no singing, no voice and no vocal sample anywhere; distorted guitars, bass and a drum kit; a hard final hit, then feedback. Its section times were rough (it put the silence at 1:59 to 2:05; MEASURED it is at 153.62 to 154.56 s), so I use none of its times.

## 4. Stops, silences and the big moments (MEASURED)

| Where | Seconds | What |
|---|---|---|
| 24.3 to 25.1 | 45.24 to 45.97 | stop, 0.73 s at 30 dB under the loud level |
| 45.4 | 85.82 to 85.97 | 0.15 s at 22 dB under, just before 46.1 |
| 53.3 to 54.1 | 100.44 to 101.21 | stop, 0.77 s at 28 dB under; 54.1 then rises 19.0 dB over the beat before it |
| 70.1 to 71.4 | 131.70 to 135.03 | held sound, no onset, no low band, 7 to 11 dB under; NOT silence; pickup at 71.4 |
| 79.1 to 80.1 | 148.85 to 150.75 | one onset at 79.1, then 9 to 10 dB under, no low band |
| 80.1 | 150.75 | one full hit, dies away to 12 dB under by 80.3 |
| 81.3 to 82.1 | 153.62 to 154.56 | digital silence, 0.94 s (two beats), 87 dB under |
| 82.1 | 154.560 | the return: +47.5 dB over the beat before it; the skill marks it the strongest event of the track |
| 91.3 | 172.657 | last hit (skill); the sound holds to 173.61 s and is cut there; no fade |

### First beat of each phrase

Level of the first beat against bars 72 to 78; the jump over the beat before; the low band (under 110 Hz) in that beat; onset strength in the low, mid and high band at the line (1.0 = the 99.5th percentile of that band).

| Line | Seconds | First beat | Jump | Low band | Onset low, mid, high |
|---|---|---|---|---|---|
| 9.1 | 15.495 | -1.8 dB | +4.7 dB | -2.2 dB | 1.12, 0.57, 0.60 |
| 17.1 | 30.735 | +0.4 dB | +6.9 dB | +1.6 dB | 1.17, 1.02, 0.75 |
| 25.1 | 45.975 | +1.2 dB | +29.8 dB | +3.4 dB | 1.06, 0.98, 0.79 |
| 33.1 | 61.215 | -1.4 dB | +1.1 dB | -2.3 dB | 0.00, 1.32, 0.86 |
| 40.1 | 74.550 | -3.4 dB | -2.3 dB | -22.6 dB | 0.00, 1.04, 0.00 |
| 42.1 | 78.360 | -1.2 dB | +5.3 dB | -0.9 dB | 1.28, 1.15, 1.10 |
| 46.1 | 85.980 | +0.5 dB | +7.1 dB | +1.6 dB | 1.11, 1.10, 1.04 |
| 48.1 | 89.790 | +1.1 dB | +1.0 dB | +2.4 dB | 0.00, 0.85, 1.29 |
| 50.1 | 93.600 | +0.8 dB | +0.8 dB | +2.1 dB | 0.00, 0.71, 1.22 |
| 52.1 | 97.410 | +1.2 dB | +1.0 dB | +2.5 dB | 0.00, 0.86, 1.06 |
| 54.1 | 101.220 | +2.2 dB | +19.0 dB | +2.3 dB | 0.99, 1.64, 1.33 |
| 56.1 | 105.030 | +1.0 dB | -0.5 dB | +1.1 dB | 0.00, 0.84, 1.16 |
| 58.1 | 108.840 | +1.4 dB | +3.5 dB | +1.5 dB | 0.00, 0.79, 1.19 |
| 60.1 | 112.650 | +1.3 dB | +0.5 dB | +1.2 dB | 0.00, 0.68, 1.30 |
| 62.1 | 116.460 | +2.5 dB | +10.1 dB | +3.4 dB | 1.24, 0.72, 1.07 |
| 64.1 | 120.270 | +0.2 dB | +0.1 dB | +0.2 dB | 0.90, 0.63, 0.95 |
| 66.1 | 124.080 | +0.5 dB | +0.5 dB | +0.9 dB | 1.10, 0.87, 1.09 |
| 68.1 | 127.890 | +0.3 dB | +0.1 dB | -0.1 dB | 0.62, 0.87, 1.01 |
| 70.1 | 131.700 | -8.8 dB | -6.9 dB | -39.2 dB | 0.00, 0.00, 0.00 |
| 72.1 | 135.510 | +0.3 dB | +5.1 dB | +0.5 dB | 0.00, 1.45, 1.06 |
| 74.1 | 139.320 | -0.7 dB | -1.1 dB | -0.2 dB | 0.00, 1.00, 0.79 |
| 76.1 | 143.130 | -0.3 dB | -1.2 dB | +0.1 dB | 0.67, 1.21, 1.11 |
| 79.1 | 148.845 | -5.8 dB | -6.5 dB | -17.1 dB | 0.00, 0.99, 0.00 |
| 80.1 | 150.750 | +0.2 dB | +9.3 dB | +1.1 dB | 1.30, 1.02, 1.54 |
| 82.1 | 154.560 | -0.0 dB | +47.5 dB | +0.5 dB | 1.31, 1.08, 1.37 |
| 84.1 | 158.370 | +1.3 dB | +4.3 dB | +2.2 dB | 1.20, 0.76, 1.44 |
| 86.1 | 162.180 | +0.9 dB | +7.1 dB | +1.0 dB | 1.14, 0.98, 1.39 |
| 88.1 | 165.990 | +1.0 dB | +3.6 dB | +1.8 dB | 1.29, 1.10, 1.18 |
| 90.1 | 169.800 | +0.8 dB | +7.4 dB | +1.1 dB | 1.26, 1.08, 1.51 |

Reading: of the lines 42, 46, 54 and 62 the heaviest first beat is 62.1 (+2.5 dB, low band +3.4 dB, jump +10.1 dB); the next is 54.1 (+2.2 dB, jump +19.0 dB, the strongest mid onset of the table), because it follows the stop. 46.1 is third, 42.1 fourth. 50.1 and 52.1 are ordinary downbeats (jump under 1 dB, no low onset on the line).

## 5. Hits, bar by bar (MEASURED, by band, on sixteenths)

Sixteen cells a bar, four groups of four = the four beats. K = onset under 110 Hz (the kick's band). S = onset in 160 to 2500 Hz without a low onset (snare, tom or guitar attack: the band cannot tell which). X = both together. k = soft low onset. h = onset over 6 kHz only. A dot = nothing new starts. Thresholds: K 0.50, k 0.30, S 0.55, h 0.50 of the band's 99.5th percentile, a local peak within 30 ms of the cell. The same cells are in map.bands.json (the skill's form, 16 cells a bar), which is the file to lint against; map.json is the skill's own output, kept as printed.

```
bar   seconds   beat1 beat2 beat3 beat4   level
  1     0.255   SSXX  Kk..  ....  ....    -7.1
  2     2.160   ....  ....  ....  SSXS    -7.1
  3     4.065   SSSX  K...  ....  h.K.    -5.7
  4     5.970   SK.S  K.XK  ShkK  SKKK    -1.9
  5     7.875   SSSS  ....  ....  ....    -6.6
  6     9.780   ....  ....  ....  SSSh    -6.6
  7    11.685   S.SS  KSXK  SXSK  .KXK    -1.3
  8    13.590   XKKk  ...k  .S..  S...    -7.4
  9    15.495   XkKK  ..K.  SK..  ....    -2.5
 10    17.400   K..K  .kK.  S...  KKKK    -1.7
 11    19.305   K.KK  ..K.  XK.k  K...    -2.8
 12    21.210   hKKK  h..K  SKKK  K..K    -1.3
 13    23.115   K.KK  .KK.  SK..  ....    -2.6
 14    25.020   KkKK  ..K.  S..S  KKKK    -1.7
 15    26.925   XKSS  KhXK  XhSK  Kh.K    -1.2
 16    28.830   X.k.  ...k  .S..  S...    -7.4
 17    30.735   XKKK  X..h  X...  XKh.    -0.7
 18    32.640   .k.X  hKS.  S.K.  h.KK    -1.9
 19    34.545   S...  h...  S...  XKhS    -0.8
 20    36.450   .S.X  SKXS  SXKS  KKKK    -0.7
 21    38.355   KKKK  KKKK  S...  X..K    -0.8
 22    40.260   ...X  hKS.  SKK.  S.KK    -1.9
 23    42.165   XK.h  h..h  S...  Xh.h    -0.7
 24    44.070   hSkX  XKXK  K...  ....    -4.8
 25    45.975   XKK.  S...  S.XX  KXh.    +0.1
 26    47.880   .S.S  ..Xk  SKKK  XhKK    -2.5
 27    49.785   K.K.  S...  S.Xh  kXh.    -3.0
 28    51.690   .S.S  ..Xh  SShh  KKKK    -2.2
 29    53.595   h.K.  S...  S.XK  .XK.    -2.9
 30    55.500   .S.S  h.Xk  SKKK  XKKK    -2.3
 31    57.405   hK.K  KKS.  S...  X.k.    -2.4
 32    59.310   K.KX  ..XK  XKSK  SKS.    -1.4
 33    61.215   SK.S  SKKX  XK.h  S.Kh    -1.3
 34    63.120   Sh.h  S.KX  SK.K  SKKK    -1.2
 35    65.025   SKkX  XkKX  SK.K  SKSX    -1.6
 36    66.930   SK.X  X...  ShSK  SXSK    -0.9
 37    68.835   XKKK  SKXS  SKKK  S.KK    -1.4
 38    70.740   XS.S  S.XX  SK.h  SKKK    -1.2
 39    72.645   K..X  SKS.  XkSk  X.K.    -1.7
 40    74.550   S...  SS..  S...  .S..    -4.1
 41    76.455   ....  ....  ....  S...    -8.6
 42    78.360   XkKK  ..h.  XKKK  ...k    -2.0
 43    80.265   KK.h  ..K.  S.Sh  KXKK    -1.3
 44    82.170   X.Sh  XSXh  SXX.  XKSh    -0.3
 45    84.075   SK..  ....  .S..  S...    -7.6
 46    85.980   X.Kh  X.KK  S...  XKKK    -0.7
 47    87.885   K..X  ..X.  X...  K...    -1.5
 48    89.790   S.KK  SKK.  S...  XhK.    +0.1
 49    91.695   KK.X  S.XS  SXKK  SKSK    -0.0
 50    93.600   SK.K  XKKh  S...  XKKK    -0.2
 51    95.505   h..X  h.X.  S.K.  K..k    -0.9
 52    97.410   S.h.  KXKK  S...  XShK    +0.2
 53    99.315   XS.X  S.SK  ....  ....    -4.2
 54   101.220   XKS.  ..Sk  k...  S...    -2.0
 55   103.125   ..S.  S...  X..K  XKS.    -1.6
 56   105.030   SKX.  .Kk.  ....  .k..    -2.7
 57   106.935   h...  S...  h.S.  S...    -4.7
 58   108.840   S.X.  K.Xk  ..k.  ....    -2.5
 59   110.745   ..S.  S.S.  SKhh  X.SK    -2.0
 60   112.650   SKSK  K..k  KkX.  SKX.    -0.2
 61   114.555   SKXS  SKSK  S...  ....    -3.6
 62   116.460   X.SK  K.kk  XKSh  X.XS    +0.8
 63   118.365   K...  h.X.  SKXK  ShKK    -1.1
 64   120.270   X.h.  K...  S.XK  h.hh    -1.0
 65   122.175   S...  h.X.  SKXK  X.KK    -0.8
 66   124.080   X.XK  ....  S.XK  .kkK    -0.5
 67   125.985   XKS.  ..XK  SKSK  SXKK    -0.8
 68   127.890   XkS.  ..X.  S.Kh  SKhh    -0.1
 69   129.795   X...  ..K.  SKXK  SSSS    -1.4
 70   131.700   ....  ....  ....  ....   -10.4
 71   133.605   ....  ....  ....  S...    -7.3
 72   135.510   SXKh  X.hk  SK.K  SkXK    -0.1
 73   137.415   SX.k  X.kh  XK.X  SKKh    +0.3
 74   139.320   SK.K  SkKh  XK.h  S.Kh    -0.5
 75   141.225   XK.K  S.XK  XhXh  ShX.    +0.4
 76   143.130   XKkK  XKKh  SK.K  S.XK    -0.4
 77   145.035   SK.h  S.Xh  XX.S  XKKh    +0.2
 78   146.940   XKK.  X.X.  XKS.  X.SS    -0.0
 79   148.845   S...  ....  S...  S...    -8.4
 80   150.750   XhK.  h...  ...S  ....    -4.9
 81   152.655   ..S.  S...  ....  ....   -15.0
 82   154.560   XKKh  K...  ..XK  XSSX    -1.0
 83   156.465   S.S.  ....  ..XK  S...    -1.9
 84   158.370   XhXK  h...  S..S  XKKK    -0.0
 85   160.275   XKX.  XXKX  S...  h...    -1.5
 86   162.180   XKhK  h...  S..S  X.KX    -0.7
 87   164.085   XKXK  XXXS  X...  h...    -0.5
 88   165.990   XhK.  h...  S..S  X.XK    -0.7
 89   167.895   SKX.  XSKh  S..S  h...    -1.4
 90   169.800   X.X.  h.XS  S.XX  X.KS    +0.3
 91   171.705   XKX.  XK.K  S...  h...    -0.4
```

### Where the backbeat sits (mean onset strength of the mid band on beats 1, 2, 3, 4)

| Bars | 1 | 2 | 3 | 4 | Reading |
|---|---|---|---|---|---|
| 1 to 8 | 0.78 | 0.23 | 0.41 | 0.64 | figures on beat 1 and beat 4 |
| 9 to 16 | 0.60 | 0.22 | 0.79 | 0.48 | beat 3 (half time) |
| 17 to 24 | 0.48 | 0.34 | 0.92 | 0.70 | beat 3, then 4 |
| 25 to 32 | 0.49 | 0.43 | 1.18 | 0.45 | beat 3 (half time) |
| 33 to 39 | 1.00 | 0.97 | 1.10 | 1.14 | every beat |
| 40 to 41 | 0.72 | 0.49 | 0.52 | 1.10 | pickup on beat 4 of bar 41 |
| 42 to 45 | 0.99 | 0.46 | 0.78 | 0.78 | beat 1, then 3 and 4 |
| 46 to 53 | 0.77 | 0.53 | 0.96 | 0.83 | beat 3, with 1 and 4; on beat 3 of bars 46, 48, 50, 52 the mid hit stands alone |
| 54 to 61 | 0.78 | 0.58 | 0.80 | 0.76 | no clear backbeat |
| 62 to 69 | 0.68 | 0.34 | 1.16 | 0.61 | beat 3 (half time); beat 1 carries the low band |
| 70 to 71 | 0.16 | 0.42 | 0.36 | 0.84 | pickup on beat 4 of bar 71 |
| 72 to 78 | 1.07 | 0.97 | 0.91 | 1.08 | every beat |
| 79 to 81 | 0.80 | 0.45 | 0.40 | 0.33 | 79.1 and 80.1 only |
| 82 to 91 | 0.86 | 0.67 | 1.00 | 0.69 | beats 1 and 3 |

Nowhere does the mid band sit on beats 2 and 4 alone; in bars 72 to 78 and 33 to 39 every beat carries a mid onset.

## 6. Builds and drops (MEASURED from sections 3 and 4)

Drops = a first beat that jumps 5 dB or more over the beat before it, largest first (all others in the table of section 4 jump less):

| Place | Seconds | Jump | What stands before it |
|---|---|---|---|
| 82.1 | 154.560 | +47.5 dB | 0.87 s under -60 dBFS (the gap, section 7) |
| 25.1 | 45.975 | +29.8 dB | stop of 0.73 s from 24.3 |
| 54.1 | 101.220 | +19.0 dB | stop of 0.77 s from 53.3; the strongest mid onset of the track |
| 62.1 | 116.460 | +10.1 dB | bar 61 with nothing new after beat 3; the heaviest first beat before bar 82 (+2.5 dB, low band +3.4 dB) |
| 80.1 | 150.750 | +9.3 dB | bar 79, one onset, no low band |
| 90.1 | 169.800 | +7.4 dB | |
| 46.1 | 85.980 | +7.1 dB | 0.15 s at 22 dB under, at 45.4 |
| 86.1 | 162.180 | +7.1 dB | |
| 17.1 | 30.735 | +6.9 dB | bar 16 sparse |
| 42.1 | 78.360 | +5.3 dB | the break, bars 40 to 41, pickup at 41.4 |
| 72.1 | 135.510 | +5.1 dB | the held sound, bars 70 to 71, pickup at 71.4 |

Builds = what leads into a drop:

- Pickups on beat 4: 41.4 (into 42.1), 45.4 (into 46.1), 71.4 (into 72.1).
- Runs of sixteenths: bar 61 beats 1 to 2 (eight in a row, then nothing new after beat 3, into 62.1); 67.3 to 67.4 (eight); 69.4 (four, the last beat before the held sound).
- Bars 72 to 78: the loudest section, a mid onset on every beat, 7 bars, 13.33 s; then bar 79 falls to one onset.
- The mean levels of neighbouring sections differ by 2.5 dB or less, except into and out of bars 40 to 41, 70 to 71 and 79 to 81 (section 3). UNKNOWN: whether any section rises in level inside itself; the level of each bar stands in the last column of section 5.

Quiet places (level against bars 72 to 78): bars 40 to 41 (-5.8 dB, no low band), bars 70 to 71 (-8.6 dB, no onset in bar 70, no low band), bar 79 (no low band), bars 80.2 to 81.2 (-9 to -14 dB), and the three stops. In bars 41, 45, 70, 71 and 79 the band of a voice (300 to 3400 Hz) is only 2 to 6 dB under the loudest section; in bar 40 it is 2.6 dB over it.

## 7. The gap, bars 80 to 82 (MEASURED 07:24Z December 4 on the 48 kHz copy, 5 ms windows)

Level of each beat against bars 72 to 78:

| Beat | Seconds | Level |
|---|---|---|
| 80.1 | 150.750 | +0.2 dB (one full hit) |
| 80.2 | 151.226 | -9.0 dB |
| 80.3 | 151.702 | -12.1 dB |
| 80.4 | 152.179 | -10.8 dB |
| 81.1 | 152.655 | -13.8 dB |
| 81.2 | 153.131 | -10.9 dB |
| 81.3 | 153.607 | -27.6 dB |
| 81.4 | 154.084 | -44.7 dB |
| 82.1 | 154.560 | -0.0 dB (the return) |

Under -60 dBFS:

- 152.025 to 152.060 s (35 ms), in the last sixteenth of 80.3; the sound comes back by itself at 152.06 s.
- 152.855 to 152.895 s (40 ms), in 81.1.
- 153.090 to 153.135 s (45 ms), at the end of 81.1.
- 153.690 to 154.555 s (0.865 s): the gap. The sheet of December 2 read it as digital silence from 153.62 to 154.56 s, 87 dB under the loud level (0.94 s, two beats).

After beat 80.1 no onset in the low band until 82.1 (section 5); onsets in the mid band on the last sixteenth of 80.3 (152.06 s), on the third sixteenth of 81.1 and on 81.2.

## 8. Where the length can change without a join in sounding music (MEASURED that nothing sounds at the cut)

- In the gap 153.69 to 154.555 s: whole beats of silence can be added, or the music can stay out for any length and come back on any later first beat.
- At the stops: 45.24 to 45.97 s (before 25.1) and 100.44 to 101.21 s (before 54.1), 28 to 30 dB under, not silence.
- Whole track 174.552 s, 91 bars. Bars 40 to 91 without a join: 52 bars, 99.06 s. Bars 82 to 91: 19.05 s; bars 84 to 91 are four phrases of two bars with like cells (84, 86, 88, 90 and 85, 87, 89, 91).
- UNKNOWN: how any join inside sounding music reads. One such join was made and laid (end of 68.4 to 76.1, crossfade 240 samples); nothing counts as heard (STATED by the lead).
- Cost: cutting and laying the track needs no paid call and no draw.

## 9. Voice takes in the fight

As laid in the film of December 3 (MEASURED from the lay record of the last mix, sha256 3ac5528f):

| Voice | Length | State |
|---|---|---|
| Line 6, narrator (line.boss.verify.0) | 4.270 s | old words; its first sentence is not in the take |
| Line 7, narrator | 1.783 s (107 frames) | four approved words only; the rest of line 7 has no approved take |
| The shout | 4.015 s (192,717 samples) | stand-in, old words (five years). STATED by the sound index: its words start at 0.10, 0.66 and 1.30 s, its peak is at 1.85 s, its hold ends at 3.21 s |

Older kept takes of line 7, slow, with pause marks (STATED by audio/TAKES.json, not laid): 23.638 s (marks 0.094 to 23.418), 5.851 s (0.052 to 5.644), 4.087 s (0.028 to 3.980).

No take exists on any machine of ours for: "Two-factor authentication engages."; line 7 in its approved words beyond the four; the scream; the shout with ten years. ESTIMATE only, at the measured pace of 15.5 characters a second: "Two-factor authentication engages." 2.2 s (1.9 to 2.6); line 7, 113 characters, 7.3 s (6.5 to 8.7); the shout 4.0 s (3.5 to 4.5); the scream 2 to 4 s with nothing measured under it.

Every paid sound call is on hold (STATED by the lead), so no new take can be made until the lead lifts it.

In beats of the track: 4.015 s is 8.43 beats; 4.270 s is 8.97 beats; 1.783 s is 3.74 beats; 7.3 s is 15.3 beats.

## 10. How the film of December 3 used the track (STATED by my lay record; the old fight, for reference only)

- Track 5 dB under its own level, 12 dB further under the narrator.
- Bars 19.2 to 24.3 for the entrance, then 9.70 s without music; bars 40.1 to the end of 68.4, a join to 76.1, on to bar 80; music out in bar 80; no music under the shout; bars 90.1 to the end with the fire.
- 29 bars, 3,314.7 frames (55.24 s), lay between the break entering on 40.1 and the join.

## 11. Files

| File | What |
|---|---|
| Worst-Job-Boss-Audio.mp3 | the track, asset 3b521aee-1e44-44ae-bc94-a3838d472792, sha256 eeed4fa8c00e6a4b26129b3a4c520377ce9b9f3afe69c77d99944acb6772d1d4; on the sound helper's machine, outside every repo |
| map.bands.json | this map in machine form, 16 cells a bar, sections and events; sent with this sheet. Places on sixteenths are written as a pair, for example [62, 1.25] |
