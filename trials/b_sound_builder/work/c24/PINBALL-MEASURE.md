# Pinball hits: the measure after laying (way 1, nothing dropped)

All figures MEASURED on my scratch run of the film's own mixer at commit 15101d55 (local, not pushed), no narrator, the 261 touch events read from the pinball helper's list pinball-hit-events-cb4be3a6.csv, since no join carries them yet. Logs: pin/mix/mix-lower.log EXIT 0, pin/measure-lower.log EXIT 0, pin/clip.log EXIT 0, /tmp/tsc-touch.log EXIT 0, /tmp/vt-audio.log EXIT 0 (24 files, 291 tests passed, 11 skipped). I have heard nothing: how any of it sounds is UNKNOWN. This file replaces the one of 08:42Z.

## 1. Events and contacts

- Touch events from the page: 261. Touch sounds laid: 261, each on the frame of its own event. Silent: 0.
- Contacts of the list (388 hits) against sounds within one frame:

```
MEASURE lower: contacts of the list against sounds laid within one frame. touch sounds laid 261, touch events left silent by the rule 0
kind                                hits  cue today   own sound in 1 frame only another sound there no sound at all
ball on ball: steel with steel        85          0                     85                        0              0
bumper                                67         65                     67                        0              0
sling                                 64         50                     64                        0              0
wall                                  51          0                     51                        0              0
building                              27          1                     27                        0              0
ball on ball: clear with steel        27          9                     27                        0              0
bat                                   22          0                     22                        0              0
rail (guide)                          22          0                     22                        0              0
post                                  20          0                     20                        0              0
lift door (shut)                       2          0                      2                        0              0
bat (shot)                             1          0                      1                        0              0
ALL                                  388        125                    388                        0              0
LEFT WITHOUT A SOUND OF THEIR OWN (0): row, film frame, ball, kind, thing, speed into it, why, what else starts within one frame
```
"own sound": a sound of that contact's own kind (its cue of today, or its touch sound) starts within one frame of it. The 178 turns get no sound and are not in the table.

## 2. The 14 that were silent at 08:42Z and now sound

| film frame | event | level dB |
|---|---|---|
| 6674 | touch:ball:steel.3:1:36.28 | -16.4 |
| 6674 | touch:ball:steel.4:1:48.13 | -1.9 |
| 6705 | touch:guide:street.police.roof:2:10.01 | -24.0 |
| 6717 | touch:guide:street.police.roof:3:29.19 | -14.7 |
| 6722 | touch:guide:street.firehouse.roof:2:33.53 | -1.5 |
| 6740 | touch:guide:street.police.roof:4:8.76 | -13.2 |
| 6750 | touch:building:street.police:3:35.16 | -13.1 |
| 6752 | touch:guide:street.police.roof:3:21.33 | -17.5 |
| 6840 | touch:wall:street.top:3:30.26 | -14.4 |
| 6849 | touch:guide:street.police.roof:1:27.89 | -15.1 |
| 6858 | touch:ball:steel.2:1:2.28 | -32.0 |
| 6858 | touch:wall:street.top:1:0.60 | -32.0 |
| 6872 | touch:guide:street.firehouse.roof:5:25.81 | -15.8 |
| 6889 | touch:wall:street.wall.left.upper:1:14.36 | -20.9 |

## 3. Sounds more than 24 dB under their kind's full level

- Levels of the 261: 0 to -6 dB: 88, -6 to -12: 46, -12 to -18: 48, -18 to -24: 40, -24 to -30: 24, under -30: 15.
- Speed step and ceiling step together: 37 lie more than 24 dB under; the lowest is -32.0 dB.
- With the third step counted too (6 dB lower beside a standing hit): 39 lie more than 24 dB under; the lowest is -38.0 dB, three sounds.
- By the speed step alone none can: its floor is -20 dB, and 19 sounds sit on that floor.
- Steps laid: ceiling on 101 sounds, beside a standing hit on 47, both on 11.
- In film frames 6840 to 6870: 42 touch sounds, 12 of them more than 24 dB under.

| level dB | film frame | kind | thing | ball | speed | speed step dB | other steps |
|---|---|---|---|---|---|---|---|
| -38.0 | 6657 | wall | street.top | 1 | 2.53 | -20.0 | ceiling -12, beside a standing hit -6 |
| -38.0 | 6745 | bat | street.flipper.right | 0 | 1.12 | -20.0 | ceiling -12, beside a standing hit -6 |
| -38.0 | 6770 | building | street.firehouse | 1 | 2.78 | -20.0 | ceiling -12, beside a standing hit -6 |
| -32.1 | 6747 | steel | steel.4 | 3 | 11.78 | -14.1 | ceiling -12, beside a standing hit -6 |
| -32.0 | 6687 | steel | steel.3 | 2 | 1.46 | -20.0 | ceiling -12 |
| -32.0 | 6705 | wall | street.top | 1 | 2.85 | -20.0 | ceiling -12 |
| -32.0 | 6732 | wall | street.top | 5 | 1.71 | -20.0 | ceiling -12 |
| -32.0 | 6743 | wall | street.shoulder.step.right | 0 | 0.06 | -20.0 | ceiling -12 |
| -32.0 | 6758 | wall | street.top | 3 | 1.05 | -20.0 | ceiling -12 |
| -32.0 | 6858 | steel | steel.2 | 1 | 2.28 | -20.0 | ceiling -12 |
| -32.0 | 6858 | wall | street.top | 1 | 0.60 | -20.0 | ceiling -12 |
| -32.0 | 6862 | steel | steel.5 | 4 | 0.81 | -20.0 | ceiling -12 |
| -32.0 | 6871 | post | street.sling.post.left.a | 4 | 1.05 | -20.0 | ceiling -12 |
| -32.0 | 6887 | steel | steel.4 | 3 | 5.30 | -20.0 | ceiling -12 |
| -31.9 | 6700 | steel | steel.2 | 1 | 6.04 | -19.9 | ceiling -12 |
| -29.8 | 6807 | clear | steel.4 | 0 | 7.70 | -17.8 | ceiling -12 |
| -29.7 | 6620 | building | street.firehouse | 1 | 5.22 | -17.7 | ceiling -12 |
| -29.2 | 6767 | guide | street.firehouse.roof | 1 | 5.53 | -17.2 | ceiling -12 |
| -27.4 | 6892 | steel | steel.5 | 3 | 10.18 | -15.4 | ceiling -12 |
| -27.4 | 6851 | steel | steel.2 | 1 | 10.20 | -15.4 | ceiling -12 |
| -26.9 | 6853 | steel | steel.2 | 1 | 10.80 | -14.9 | ceiling -12 |
| -26.5 | 6850 | steel | steel.4 | 3 | 11.31 | -14.5 | ceiling -12 |
| -26.4 | 6852 | building | street.police | 4 | 7.66 | -14.4 | ceiling -12 |
| -26.0 | 6841 | clear | steel.1 | 0 | 11.94 | -14.0 | ceiling -12 |
| -26.0 | 6604 | bat | street.flipper.right | 0 | 1.12 | -20.0 | beside a standing hit -6 |
| -25.7 | 6667 | steel | steel.4 | 2 | 12.38 | -13.7 | ceiling -12 |
| -25.3 | 6860 | steel | steel.5 | 4 | 12.93 | -13.3 | ceiling -12 |
| -25.2 | 6743 | guide | street.police.roof | 4 | 8.74 | -13.2 | ceiling -12 |
| -25.0 | 6770 | wall | street.top | 3 | 17.80 | -7.0 | ceiling -12, beside a standing hit -6 |
| -25.0 | 6847 | steel | steel.2 | 1 | 13.41 | -13.0 | ceiling -12 |
| -24.6 | 6652 | guide | street.firehouse.roof | 3 | 9.34 | -12.6 | ceiling -12 |
| -24.6 | 6776 | guide | street.firehouse.roof | 3 | 9.41 | -12.6 | ceiling -12 |
| -24.6 | 6807 | steel | steel.4 | 2 | 14.14 | -12.6 | ceiling -12 |
| -24.5 | 6849 | steel | steel.4 | 2 | 14.19 | -12.5 | ceiling -12 |
| -24.5 | 6754 | guide | street.firehouse.roof | 1 | 9.51 | -12.5 | ceiling -12 |
| -24.5 | 6767 | guide | street.firehouse.roof | 5 | 9.52 | -12.5 | ceiling -12 |
| -24.4 | 6842 | steel | steel.5 | 1 | 14.48 | -12.3 | ceiling -12 |
| -24.3 | 6879 | guide | street.firehouse.roof | 5 | 9.68 | -12.3 | ceiling -12 |
| -24.0 | 6705 | guide | street.police.roof | 2 | 10.01 | -12.0 | ceiling -12 |

## 4. The listening file

`LISTEN_pinball-hits_film-frames-6240-to-6990_now-then-with-hits.mp3`, 625,580 bytes, sha256 e953fc28a1d6ac7c43b5a1d7e7a86aed7d2c9ddac1fc49e1e297f3cdb5795135. 26.0 s: 0.0 to 12.5 s the film as it is now, 1 s of silence, 13.5 to 26.0 s the same frames with the hits on. Film frames 6240 to 6990 (12.5 s), which hold 6840 to 6870. Both halves come out of the film's own mixer whole and are cut after it, each at the master gain its own mix got: now 4.82 dB, with the hits 4.73 dB, so every standing sound is 0.09 dB lower in the second half. Clip rms now -25.86 dBFS, with the hits -24.78 dBFS; peak 0.849 in both.

## 5. What the code does and does not do

- src/audio/touch.ts holds the table (kind, kept file, cut, filter), the level rule and the ceiling; src/audio/mix.ts lays the sounds; tests/audio-touch.test.ts tests them.
- Behind the switch: touch.ts reads PINBALL_HITS from src/config.ts the way the helper's hits.ts does. My branch has no such switch yet (it is wiring's file), so there it reads off, and the mix with the code in is the same bytes as the mix without it (sha256 086be6ec... both, MEASURED). My scratch mixer turns the touches on by a mixer input for the listening file only.
- No file entered audio/kept, nothing replaced, no cue length changed, no ledger row, nothing generated. No pitch offset: takes rotate per kind and the level varies.
- With the touches in, the whole film reads -16.63 LUFS at master gain 4.73 dB, true peak -1.4 dB (4.82 dB without them at the same target).
- Not done: the 97 spans. Rows 192 and 615 of the contact list get no event from the page; both have their sling sound within one frame.
