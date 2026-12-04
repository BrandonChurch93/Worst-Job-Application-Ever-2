# Worst Job Application Ever: map of the boss fight track (Change Note 013 item 11)

Made by the sound helper (b_sound_builder), December 2, 2026, 01:25 UTC (6:25 PM MT December 1). First sheet. Nothing generated, nothing spent, no call to any sound service. The track lies on the sound helper's machine only, outside every repo.

Labels: MEASURED = a script printed it. STATED = taken from a document, a person or the listening model. UNKNOWN = not tested, with what would test it. A model cannot hear: nothing below says how anything sounds, except lines marked STATED by the listening model.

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

Nowhere does the mid band sit on beats 2 and 4 alone. Blows written on beats 1 and 3 stand; in bars 72 to 78 and 33 to 39 every beat carries one.

## 6. The stretch for the boss scene (proposal)

Bars 40 to 91 as they stand, with no join: 52 bars, 99.06 s, then 0.94 s of silence. From bar 40 on the track is already in the order of the scene: a break to fade in on, a figure with hard single hits, a riff, a stop, a sparse breakdown, the heaviest downbeat, a held sound, the loudest section, a hold, one hit, silence, the return. This is the Builder's frame (fight before bar 70, Breath on 70 to 71, the charge to 80, silence in 81, the blast on 82) and the fight helper's Fit 1. Stretch time = track time minus 74.550 s. Frames at 60 a second, counted from the first frame of the stretch.

| Bars | Track s | Stretch s | Frame | Length | In the scene (proposal) |
|---|---|---|---|---|---|
| 40 to 41 | 74.550 | 0.000 | 0 | 3.81 s | the fade in; line B1 |
| 42 to 45 | 78.360 | 3.810 | 228 | 7.62 s | 42.1 the full band enters: the boss stands (phrase A) |
| 46 to 49 | 85.980 | 11.430 | 685 | 7.62 s | phrase B |
| 50 to 53 | 93.600 | 19.050 | 1142 | 7.62 s | phrase C; the stop at 53.3 (stretch 25.89 to 26.66 s) |
| 54 to 57 | 101.220 | 26.670 | 1600 | 7.62 s | phrase D; 54.1 the second hardest hit |
| 58 to 61 | 108.840 | 34.290 | 2057 | 7.62 s | phrase E; nothing new after 61.3 |
| 62 to 65 | 116.460 | 41.910 | 2514 | 7.62 s | phrase F; 62.1 the heaviest downbeat of the fight |
| 66 to 69 | 124.080 | 49.530 | 2971 | 7.62 s | phrase G; a run of sixteenths at 69.4 |
| 70 to 71 | 131.700 | 57.150 | 3428 | 3.81 s | phrase H, the Breath; pickup at 71.4 (stretch 60.48 s) |
| 72 to 78 | 135.510 | 60.960 | 3657 | 13.33 s | the charge; a hit on every beat |
| 79 | 148.845 | 74.295 | 4457 | 1.90 s | hold; no low band |
| 80 | 150.750 | 76.200 | 4571 | 1.90 s | one hit, dying away |
| 81 | 152.655 | 78.105 | 4686 | 1.90 s | digital silence from 81.3 (stretch 79.06 s) |
| 82 to 91 | 154.560 | 80.010 | 4800 | 19.05 s | 82.1 the blast; last hit 91.3 (stretch 98.11 s); end 99.06 s |

Where the length can change without stretching time and without a join inside sounding music (MEASURED that nothing sounds at the cut; how each reads is by ear):

1. The head. The fade in may begin at 40.1, at 41.1 or at any bar before 42.
2. The Breath. Line 7 does not fit two bars: see section 7.
3. Bar 81. The silence from 81.3 is digital silence on both sides of any cut, so whole beats of silence can be added there to the length of the shout.
4. The last section. Bars 84 to 91 are four phrases of two bars whose cells are alike (84, 86, 88, 90 and 85, 87, 89, 91). If the blast, the five breaks and the fall need less than 19 s, pairs can be left out; that is a join inside loud music and needs a hearing.

A shorter fight (the fight helper's Fit 2, from bar 46) needs no cut either: the stretch then starts later, with the fade in over bars 44 to 45 or 45 alone.

### The fight helper's two fits, against the map

- Fit 1 (A 42 to 45, B 46 to 49, C 50 to 53, D 54 to 57, E 58 to 61, F 62 to 65, G 66 to 69, H 70 to 71): the track bears it. F1.1 = 62.1 is the heaviest first beat of the fight, as wanted. H = 70 to 71 has no onset and no low band, 9 to 11 dB down.
- In both fits the second hardest hit is NOT on C's first bar. 50.1 and 52.1 are ordinary downbeats. The drop the track offers is the stop at 53.3 (0.77 s) and the hit after it at 54.1 (+19.0 dB over the beat before). So either the boss's second form arrives inside the stop and its first blow is D1.1 = 54.1, or C keeps its bars and loses its claim to a hit of its own.
- D (blows on eighths) on 54 to 57 sits on the sparsest bars of the fight: 3.2 low onsets a bar against 6.4 in bars 46 to 53; bar 57 has no low band (32 dB down). The dense bars are 46 to 53 and 62 to 69. A trade of blows on eighths has more hits under it in bars 46 to 53; bars 54 to 59 have loud beats at 54.1, 55.3, 56.1, 58.1 and 59.3 and fall 6 to 8 dB between them, which is the shape of single heavy blows.
- G wants one quiet beat at G3.3 = 68.3: the map has an onset there (S). The only whole beat in bars 62 to 69 where nothing new starts is 66.2; after the downbeats of 63, 65 and 69 three to five sixteenths are empty. None of these is quiet in level.
- Runs of onsets on every sixteenth inside 42 to 69 (for a flurry or fast blasts), low band unless said: 42.1, 42.3, 43.4, 46.4, 49.3, 50.2, 50.4, 52.2; mid and low by turns at 60.1, 61.1 to 61.2 (eight sixteenths) and 67.3 to 67.4 (eight). Outside: bar 21 (eight low in a row), bar 37, 76.1 to 76.2, 84.4, 85.1 to 85.2, 87.1 to 87.2.

## 7. Room for line B1, line 7 with the scream, and the shout

MEASURED, and it decides the method: this track does not leave the band of the voice except in its three stops. In the quiet bars (41, 45, 70, 71, 79) the level between 300 and 3400 Hz is only 2 to 6 dB under the loudest section, because what remains there is guitar. In bar 40 it is 2.6 dB OVER the loudest section. So no voice gets room from the arrangement alone; each needs the music lowered under it. Three means, used together: the place (the sparsest bars), a duck (the music drops by a set amount while the voice sounds) and, if the ear asks for it, a dip of the music between 1 and 4 kHz for the same time.

Levels I start from (STATED, config/showcase.json: voice lines at -18 LUFS, film at -14 LUFS, true peak -1 dB, duck 8 dB; track -12.9 LUFS by Partner): the track 5 dB down in the fight (about -18 LUFS), 12 dB further down under the narrator, 6 dB under the scream and the shout, ramps of 150 ms down and 400 ms up. These are first settings for his ear, not findings.

| Voice | Place | Room there (MEASURED) | How the music makes room (proposal) |
|---|---|---|---|
| Line B1, "Two-factor authentication engages." | bars 40 to 41, under the fade in; the full band answers on 42.1 | 3.81 s; no low band; bar 41 is 9.5 to 10 dB down, voice band 3.5 dB down | the fade in itself: the music is held 12 dB under its fight level until the last word, then rises over the pickup 41.4 to full on 42.1. If the take is longer than about 3.3 s the fade in starts a bar earlier (bar 41 played after one more bar of the same break) or the line begins before the music |
| Line 7, the narrator's part | the Breath, phrase H | bars 70 to 71 give 3.33 s before the pickup at 71.4; the take will be longer (ESTIMATE, corrected 02:00Z December 2: about 7.3 s, range 6.5 to 8.7 s, for its 113 characters at the MEASURED pace of the lines without pauses, 15.5 characters a second, see LENGTHS.md; the first sheet said 12 to 15 s, which rested on the slow takes with pause marks; the held stand-ins for the old text run 23.3 s and 5.6 s) | Way A, my pick: the music stops with the fall at the end of bar 69 and the first sentences are spoken with no music; bars 70 to 71 enter under "But then they remember their student loans.", timed backwards from the take's end mark so that the last word ends before the pickup at 71.4, 12 dB down. Way B: the held sound of bar 70 is repeated as whole bars for the length of the take, 12 dB down; MEASURED it has no onset to repeat, but its level falls 2.5 dB inside the bar, so a repeat may pulse: by ear |
| The scream of line 7 = the power up | from 72.1, where the band returns | bars 72 to 78, 13.33 s, the loudest section: no room of its own | the power up starts on 72.1 and runs for the scream's length from the take's marks; the music 6 dB down with the 1 to 4 kHz dip for exactly that time, then back up on the next downbeat. There is no bare place for it between 72 and 81 except bar 79 (1.9 s, no low band, 6 to 10 dB down) |
| The shout, "I have ten years of experience" | the silence of bar 81, ending on 82.1 | digital silence 0.94 s (81.3 and 81.4); before it bar 81 beats 1 and 2 are 11 to 14 dB down | Partner's idea fits here and nowhere better: the track itself cuts to silence two beats before the hardest return of the file. The shout ends on 82.1, where the blast fires. For silence one beat before "I HAVE" and under all of it, whole beats of silence are added at 81.3: beats to add = the shout's length in beats, rounded up, plus 1, minus the 2 that are there (a shout of 2.8 s is 6 beats, so 5 are added and the blast moves 2.38 s later). Without any added beat the shout starts over the dying hit of bar 80, 9 to 12 dB down |

## 8. Item 10: lengths from the takes' marks

Each take has measured marks (start, end and the pauses, as in audio/kept/*.json). The mix and the picture read the same three numbers and nothing is typed by hand:

- power up length = scream end mark minus scream start mark; the power up begins on 72.1.
- finish length = shout end mark minus shout start mark; the fire is on 82.1; the finish begins at 82.1 minus that length, and the silence added at 81.3 follows the rule in section 7.
- Breath length = 0.3 s, then line 7 narrator end mark minus start mark, then 0.6 s (corrected 02:00Z: the gap after the last word was 0.3 s in the first sheet), rounded up to whole beats and laid backwards from the pickup at 71.4.

Until the takes come, the picture can be built on stand-in numbers and move when the marks arrive. UNKNOWN: all three lengths; no take of the scream or of the ten years shout is on any machine of ours.

## 9. Files

| File | What |
|---|---|
| MAP.md | this sheet |
| map.bands.json | the map in the skill's form with 16 cells a bar from section 5, my sections and events; lint cue sheets against this one. Positions on sixteenths are written as a pair, for example [62, 1.25] |
| map.json, map.png | the skill's own output, as printed, with the red gate |
| stretch-40-91.mp3 | bars 40 to 91, 100.0 s, 128 kb/s, with a fade in over bars 40 to 41, no voice, no level change: for hearing the stretch. Made by cutting, not by generation |

The track file stays on the sound helper's machine. Anyone who needs it fetches it from the library by the asset id and checks the sha256 above.

## 10. UNKNOWN, and what would test it

- Whether the click sits on the beat by ear: a person plays map/click.wav at the start, the middle and the end.
- Which instrument makes each onset: the bands cannot tell a snare from a guitar attack. A person or the listening model on single bars.
- Whether Way A or Way B reads better under line 7, and every level in section 7: his ear, on a draft with the stand-in takes (I can lay one as soon as the Builder wants it).
- Whether a join inside bars 84 to 91 is heard: a draft and a hearing.
- The lengths of B1, line 7, the scream and the shout: the real takes.
