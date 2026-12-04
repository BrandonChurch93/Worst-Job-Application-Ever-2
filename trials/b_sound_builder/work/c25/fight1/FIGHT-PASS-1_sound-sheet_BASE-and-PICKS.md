# Fight, first pass: the sound in two layings, BASE and WITH-DIRECTORS-PICKS

From the sound builder (/root/b_sound_builder), December 4, 2026, clock read 08:50Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard any of these files, and I cannot hear. Times and levels are MEASURED on the files. How any of it sounds, and whether a sound of ours can be made out under the track, is UNKNOWN. No paid call was made. No voice is laid. No sound file goes into git (order 679 point 10).

## The two layings

| | BASE | WITH-DIRECTORS-PICKS |
|---|---|---|
| Starts | on running 5.1, the page break: sample 0 is scene frame 0 | at second 0 of the 55-bar cut, running 1.1 at 0.255 s; running 5.1 at 7.875 s (sample 378,000) |
| Bars 1 to 4 | not in it | in it (his track alone, no sound of ours) |
| Running bar 45 (the bar of silence) | not in it: bar line 46 follows bar line 45 | in it |
| Length | 4,617,227 samples, 96.1922 s (5,771.5 frames) | 5,086,666 samples, 105.9722 s |
| To lay it under a film that starts on scene frame F | start the sound at F / 60 s | start the sound at 7.875 + F / 60 s |
| Scene frames | as the clock gives them with bar 45 dropped | as the clock gives them with nothing dropped |

Both are the same 117 rows, the same kept sounds and the same levels; both are 48 kHz, two channels, 16 bit, turned down by the same 1.61 dB. In each set, track alone plus our sounds alone gives the third file. The files named WITH-DIRECTORS-PICKS are byte for byte the files I sent to wiring at 1:43 AM MT under the names without that word (same sha256).

One line lays either under a silent film (MEASURED on a test film: the sound lay 0 samples off the wanted place):

`ffmpeg -i span.mp4 -ss SECONDS -i SOUND.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4` with SECONDS as in the table above.

## The files

| File | Bytes | sha256 |
|---|---|---|
| FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav | 18,468,952 | d6d1fac7edd4bf75f86dd5c79d18c62bd75dd2fb37a828b899a29545c47d092a |
| FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-ALONE_48k_UNHEARD.wav | 18,468,952 | f9719a399e79f64f9a23cb1e353c8c89185f986bab929b3a80f07c0bd9847e5d |
| FIGHT-PASS-1_BASE_from-5.1_no-bar-45_OUR-SOUNDS-ALONE_48k_UNHEARD.wav | 18,468,952 | 74d04643cb10c925685afca7e9e01cec8f6e3ad1dc32bae6a4eb9c747fc2532e |
| FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-AND-OUR-SOUNDS_UNHEARD.mp3 | 2,310,380 | 4260680e6eaa28b61de49eb1f8935db7bf0e14cca031410f55ae6df450bb5e77 |
| FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav | 20,346,708 | 282edae55e500ded1deec45dab9ae952b384dbcfce0f6d0534af4a1d54fe05b8 |
| FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-ALONE_48k_UNHEARD.wav | 20,346,708 | 7e1e87b007bbaba7fcbf2c9805a769a7d7ded07ad6116aeed782b8f97ceabf22 |
| FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_OUR-SOUNDS-ALONE_48k_UNHEARD.wav | 20,346,708 | e37c8414f484f111cf3231b5d877789dacd964322fce7ed92143c7aecfc518b7 |
| FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-AND-OUR-SOUNDS_UNHEARD.mp3 | 2,544,812 | b4a55362b4b2cd81b080482bdfe6a2f5c5ab554c810e788710b8e5b19de8f696 |
| sound-table.json | 17,032 | a12d2793989127cb1f7867895a064da9708bf20ce058adc21b1b802d1a4fc89d |

## How BASE was made, and the proof

- The track: his 54-bar cut, which is the 55-bar cut (sha256 6f67e84c...) without its 84,010 added samples of silence (MEASURED earlier: the 55-bar file is that 54-bar file with the silence set in, sample for sample), resampled from 44.1 to 48 kHz, begun at sample 378,000. Cut by whole bars, not stretched.
- Our sounds: each row laid anew at its place from the map, less the lead of 7.875 s and, from 46.1 on, less the bar (1.904989 s).
- MEASURED, BASE against the other laying: from 5.1 to one second before the place of the dropped bar the two differ by at most 0.0003 of full scale (one step of 16 bit); two seconds after it and five seconds before the end BASE lies 0 samples off the reckoned place.
- MEASURED at the join: the 10 ms windows on both sides read -95 dBFS and under, and the largest step from one sample to the next across it is 0.0000: the join lies in his own silence.
- MEASURED: rows moved earlier by 7.875 s (before the bar) or 9.780 s (after it), no other value; the first row, 5.1, lies at 0.000 s; 46.1 lies at 76.200 s (frame 4572.0).
- Peak of BASE as written: -1.00 dBFS.

## What is laid (both layings)

- 117 rows, one kept sound each, on rows whose "Heard" line names a sound and on 25.3, 38.3, 39.3, 40.4. Nothing in bars 1 to 4, 20, 33, and from 44.3 to 46.1 (MEASURED by the script: faults 0 in each laying).
- Row names come from the cue sheet JSON of 1:42 AM MT (md5 e46ee0a9...), times from the map JSON (bar starts and the beat of 0.476249 s). Three rows lie a sixteenth off a named row, as the pages say: the knee's plate one sixteenth after 29.1+, and the four ribs on the four sixteenths of 32.4.
- Our sound against the track in the first 0.1 s of each row: from 35.6 dB under to 0.8 dB over, the middle row 8.3 dB under. 25 rows lie more than 15 dB under it; whether those can be made out is UNKNOWN.
- Weak, by my own reading of the kept sheets: the roar on 8.1 is a kept shop vacuum, 1.4 s; the three beams of bar 37 are the first 0.45 s of one kept cannon blast; the pane on 16.2+ is a kept crack and its remains on 27.3+ a kept plastic shell cracking open, neither is glass breaking; 46.1 is the one kept beam, 3.8 s: it ends about running 48.1 and nothing of ours holds the beam from there to 54.1; the button on 55.1 to 55.3 is one kept button press at three levels.
- 29.4 is laid on 29.4 as the sheet says; the low hit of the track lies one sixteenth before it (the director holds this for the polish).
- The stop of four frames on 40.3 is a stop of the picture; the track runs on (STATED by the brief: it lives in the clock).

## The table

Level = the first 0.1 s of our sound and of the track at the same place, dBFS, before the trim.

| At | Sixteenths after | Second in BASE | Second in WITH-DIRECTORS-PICKS | Kept sound | Gain dB | Ours | Track | What |
|---|---|---|---|---|---|---|---|---|
| 5.1 | 0 | 0.000 | 7.875 | button-burst | -2 | -18.8 | -16.2 | the tear |
| 6.4 | 0 | 3.334 | 11.209 | slab-fire.1 | -3 | -14.9 | -15.7 | stone rising |
| 6.4+ | 0 | 3.572 | 11.447 | popup.3 | -8 | -30.2 | -16.2 | the guns come up, smaller |
| 7.1 | 0 | 3.810 | 11.685 | slab-drop.3 | -2 | -19.6 | -15.1 | the legs |
| 7.2+ | 0 | 4.524 | 12.399 | healthbar-drop | -5 | -23.6 | -14.2 | the lock |
| 8.1 | 0 | 5.715 | 13.590 | vacuum-roar | -5 | -27.9 | -16.4 | the roar: a machine, not a voice |
| 9.1 | 0 | 7.620 | 15.495 | turret-cannon | -4 | -19.5 | -12.1 | a gun burst |
| 10.2+ | 0 | 10.239 | 18.114 | button-press | -6 | -30.4 | -14.4 | the click |
| 10.3 | 0 | 10.477 | 18.352 | doors-slam | -3 | -23.0 | -14.5 | the glass snaps shut |
| 10.4 | 0 | 10.954 | 18.829 | slab-fire.2 | -3 | -15.7 | -14.3 | the swipe |
| 11.4 | 0 | 12.859 | 20.734 | turret-cannon | -4 | -19.4 | -11.0 | rockets |
| 11.4+ | 0 | 13.097 | 20.972 | cannon-fire | -4 | -18.9 | -12.9 | rockets |
| 12.3 | 0 | 14.287 | 22.162 | finish-break-1 | -4 | -19.0 | -16.7 | rocket on its helm |
| 12.3+ | 0 | 14.526 | 22.401 | cannon-fire | -4 | -19.5 | -14.5 | rocket two |
| 12.4 | 0 | 14.764 | 22.639 | finish-break-1 | -4 | -18.8 | -12.9 | rocket three |
| 12.4+ | 0 | 15.002 | 22.877 | turret-cannon | -3 | -18.3 | -13.2 | rocket four |
| 13.3 | 0 | 16.192 | 24.067 | arena-split | -4 | -21.5 | -16.6 | the beam cuts the pillar |
| 14.2+ | 0 | 17.859 | 25.734 | bolt-hit.2 | -5 | -28.4 | -14.0 | the catch |
| 14.3 | 0 | 18.097 | 25.972 | slab-drop.2 | -5 | -29.6 | -14.2 | he skips |
| 15.1 | 0 | 19.050 | 26.925 | slab-slam | -2 | -17.9 | -11.9 | the slam |
| 16.1 | 0 | 20.955 | 28.830 | slab-fire.3 | -3 | -16.8 | -14.3 | the bat |
| 16.2+ | 0 | 21.669 | 29.544 | arena-split | -3 | -20.5 | -14.0 | he goes through the left pane: it bursts |
| 17.1 | 0 | 22.860 | 30.735 | slab-drop.1 | -3 | -19.2 | -11.2 | its foot comes down; the pillar cracks |
| 17.1+ | 0 | 23.098 | 30.973 | slab-drop.2 | -6 | -30.6 | -12.4 | the pillar's top lands |
| 18.3 | 0 | 25.717 | 33.592 | slab-drop.2 | -5 | -29.6 | -13.5 | a step |
| 18.4 | 0 | 26.194 | 34.069 | slab-drop.1 | -4 | -20.2 | -13.5 | a second step |
| 21.1 | 0 | 30.480 | 38.355 | slab-drop.1 | -8 | -24.2 | -11.9 | the stab, soft |
| 22.3 | 0 | 33.337 | 41.212 | arms-out | 0 | -33.9 | -13.3 | the first arm |
| 22.4 | 0 | 33.814 | 41.689 | arms-out | 0 | -33.9 | -13.5 | the second arm |
| 23.3+ | 0 | 35.481 | 43.356 | slab-slam | -2 | -17.8 | -13.1 | the ring |
| 25.1 | 0 | 38.100 | 45.975 | slab-fire.1 | -2 | -13.9 | -11.5 | uppercut |
| 25.3 | 0 | 39.052 | 46.927 | healthbar-drop | -3 | -21.6 | -13.3 | he blocks (my row) |
| 26.2+ | 0 | 40.719 | 48.594 | stamp | -3 | -19.6 | -13.7 | side kick |
| 26.3 | 0 | 40.957 | 48.832 | slab-drop.2 | -5 | -29.3 | -12.5 | flurry 1 |
| 26.3+ | 0 | 41.196 | 49.071 | flipper-save | -3 | -28.6 | -13.3 | flurry 2 |
| 26.4 | 0 | 41.434 | 49.309 | slab-drop.2 | -5 | -29.6 | -13.4 | flurry 3 |
| 26.4+ | 0 | 41.672 | 49.547 | flipper-save | -3 | -28.8 | -13.6 | flurry 4 |
| 27.1 | 0 | 41.910 | 49.785 | cannon-fire | -3 | -18.5 | -13.1 | helm butt |
| 27.3 | 0 | 42.862 | 50.737 | slab-fire.2 | -3 | -15.7 | -15.0 | wing swat |
| 27.3+ | 0 | 43.101 | 50.976 | ball-open | -2 | -30.5 | -12.4 | the jagged glass left standing bursts |
| 28.1 | 0 | 43.815 | 51.690 | keys-break | -6 | -23.8 | -13.4 | his slide out of the shards |
| 28.2+ | 0 | 44.529 | 52.404 | dart-hit.1 | 0 | -34.4 | -13.0 | the marks, soft |
| 28.3 | 0 | 44.767 | 52.642 | turret-cannon | -4 | -19.5 | -12.6 | rocket 1 |
| 28.3+ | 0 | 45.006 | 52.881 | cannon-fire | -4 | -18.9 | -13.3 | rocket 2 |
| 28.4 | 0 | 45.244 | 53.119 | cannon-fire | -4 | -19.5 | -12.8 | rocket 3 |
| 28.4+ | 0 | 45.482 | 53.357 | cannon-fire | -4 | -19.5 | -13.9 | rocket 4 |
| 29.1 | 0 | 45.720 | 53.595 | bolt-hit.2 | -4 | -27.2 | -13.2 | hand blast 1 |
| 29.1+ | 0 | 45.958 | 53.833 | bolt-hit.3 | -4 | -30.7 | -13.1 | hand blast 2 |
| 29.1+ | 1 | 46.077 | 53.952 | finish-break-1 | -4 | -19.0 | -13.2 | the knee's plate bursts off, a sixteenth after |
| 29.3 | 0 | 46.672 | 54.547 | finish-break-3 | -3 | -18.7 | -15.0 | the knee gives |
| 29.4 | 0 | 47.149 | 55.024 | slab-drop.1 | -3 | -19.2 | -12.9 | the hull's edge meets the floor |
| 30.1 | 0 | 47.625 | 55.500 | stamp | -3 | -19.6 | -13.4 | heel drop |
| 30.2+ | 0 | 48.339 | 56.214 | slab-drop.2 | -5 | -29.6 | -13.0 | his landing |
| 30.3 | 0 | 48.577 | 56.452 | slab-drop.1 | -3 | -19.2 | -12.5 | stamp 1 |
| 30.3+ | 0 | 48.816 | 56.691 | slab-fire.1 | -3 | -14.9 | -13.3 | stamp 2 |
| 30.4 | 0 | 49.054 | 56.929 | slab-drop.1 | -3 | -18.8 | -12.7 | stamp 3 |
| 31.1 | 0 | 49.530 | 57.405 | arena-split | -4 | -21.5 | -12.9 | the weight comes on, the slab cracks |
| 31.3 | 0 | 50.482 | 58.357 | slab-fire.2 | -3 | -15.7 | -14.7 | the throw |
| 32.1 | 0 | 51.435 | 59.310 | doors-slam | -3 | -23.0 | -13.9 | fist on glass that holds |
| 32.2+ | 0 | 52.149 | 60.024 | healthbar-drop | -4 | -22.6 | -12.8 | hands on metal |
| 32.3 | 0 | 52.387 | 60.262 | finish-break-2 | -3 | -17.0 | -12.9 | the tear |
| 32.4 | 0 | 52.864 | 60.739 | bolt-hit.1 | -4 | -27.8 | -15.4 | rib 1 |
| 32.4 | 1 | 52.983 | 60.858 | bolt-hit.1 | -4 | -27.8 | -15.5 | rib 2 |
| 32.4 | 2 | 53.102 | 60.977 | bolt-hit.1 | -4 | -27.8 | -15.5 | rib 3 |
| 32.4 | 3 | 53.221 | 61.096 | bolt-hit.1 | -3 | -26.8 | -15.8 | rib 4 |
| 34.4 | 0 | 56.674 | 64.549 | dart-hit.2 | 0 | -26.0 | -15.6 | small |
| 35.1 | 0 | 57.150 | 65.025 | button-burst | -1 | -17.8 | -13.0 | the burst of the second form |
| 35.2 | 0 | 57.626 | 65.501 | bolt-hit.1 | -4 | -24.6 | -13.8 | bolt 1 |
| 35.3 | 0 | 58.102 | 65.977 | bolt-hit.2 | -4 | -27.1 | -14.5 | bolt 2 |
| 35.4 | 0 | 58.579 | 66.454 | bolt-hit.3 | -4 | -30.7 | -15.4 | bolt 3 |
| 36.1 | 0 | 59.055 | 66.930 | slab-fire.1 | -3 | -14.9 | -14.4 | straight right |
| 36.2 | 0 | 59.531 | 67.406 | healthbar-drop | -4 | -22.6 | -14.1 | it blocks |
| 36.3 | 0 | 60.007 | 67.882 | session-expired | -4 | -25.9 | -14.4 | he blocks |
| 36.4 | 0 | 60.484 | 68.359 | slab-fire.2 | -3 | -15.7 | -14.4 | straight left |
| 37.1 | 0 | 60.960 | 68.835 | big-fire | -4 | -19.9 | -15.3 | beam 1 |
| 37.2 | 0 | 61.436 | 69.311 | big-fire | -4 | -20.0 | -14.6 | beam 2 |
| 37.3 | 0 | 61.912 | 69.787 | big-fire | -3 | -19.0 | -14.3 | beam 3 |
| 37.4 | 0 | 62.389 | 70.264 | sizzle | -2 | -30.4 | -14.4 | the beam thrown off |
| 38.1 | 0 | 62.865 | 70.740 | bolt-hit.2 | -4 | -27.4 | -14.5 | hand blast |
| 38.2 | 0 | 63.341 | 71.216 | bolt-hit.3 | -4 | -30.7 | -15.0 | second hand blast |
| 38.3 | 0 | 63.817 | 71.692 | slab-drop.1 | -3 | -19.2 | -14.2 | he lands on the deck (my row) |
| 38.4 | 0 | 64.294 | 72.169 | pin-kick | -4 | -26.9 | -14.5 | the lunge |
| 39.1 | 0 | 64.770 | 72.645 | slab-fire.3 | -3 | -16.8 | -14.1 | a foreleg stabs down |
| 39.2 | 0 | 65.246 | 73.121 | slab-fire.1 | -4 | -15.9 | -14.6 | swipe |
| 39.3 | 0 | 65.722 | 73.597 | slab-drop.1 | -3 | -19.2 | -15.3 | stab into the floor (my row) |
| 39.4 | 0 | 66.199 | 74.074 | slab-fire.2 | -3 | -15.7 | -15.1 | low stab |
| 40.1 | 0 | 66.675 | 74.550 | slab-drop.2 | -5 | -29.6 | -15.0 | his landing |
| 40.2 | 0 | 67.151 | 75.026 | session-expired | -4 | -25.9 | -14.4 | its stamp |
| 40.3 | 0 | 67.627 | 75.502 | slab-slam | -2 | -17.8 | -14.1 | the two blows as one |
| 40.4 | 0 | 68.104 | 75.979 | arena-split | -3 | -20.3 | -14.4 | the slide, gouging the floor (my row) |
| 41.1 | 0 | 68.580 | 76.455 | slab-drop.2 | -5 | -29.5 | -13.6 | his landing |
| 41.3 | 0 | 69.532 | 77.407 | healthbar-drop | -4 | -22.6 | -14.1 | the block |
| 41.4 | 0 | 70.009 | 77.884 | slab-fire.3 | -3 | -16.8 | -13.8 | the backhand |
| 42.1 | 0 | 70.485 | 78.360 | cannon-fire | -4 | -19.5 | -16.2 | one blast sound |
| 42.3 | 0 | 71.437 | 79.312 | slab-drop.2 | -12 | -36.6 | -23.6 | a soft footfall |
| 42.4 | 0 | 71.914 | 79.789 | slab-drop.2 | -12 | -36.6 | -22.5 | a soft footfall |
| 43.1 | 0 | 72.390 | 80.265 | slab-drop.3 | -3 | -20.7 | -12.5 | its forefeet plant |
| 46.1 | 0 | 76.200 | 85.980 | finish-fire | -2 | -17.9 | -12.4 | both fire |
| 48.1 | 0 | 80.010 | 89.790 | slab-drop.1 | -3 | -19.2 | -11.3 | the stamp |
| 49.3 | 0 | 82.867 | 92.647 | session-expired | -3 | -24.9 | -15.8 | the foreleg planted in the beam |
| 50.1 | 0 | 83.820 | 93.600 | slab-drop.2 | -5 | -29.6 | -12.3 | step |
| 50.3 | 0 | 84.772 | 94.552 | pin-kick | -5 | -27.9 | -15.1 | step |
| 50.4 | 0 | 85.249 | 95.029 | slab-drop.2 | -5 | -29.6 | -11.1 | step |
| 50.4+ | 0 | 85.487 | 95.267 | pin-kick | -5 | -27.9 | -12.1 | step |
| 51.3 | 0 | 86.677 | 96.457 | turret-cannon | -2 | -17.5 | -14.9 | into the white core |
| 52.1 | 0 | 87.630 | 97.410 | finish-break-1 | -2 | -17.0 | -11.4 | first break |
| 52.4 | 0 | 89.059 | 98.839 | finish-break-2 | -2 | -15.9 | -11.2 | second break |
| 53.1 | 0 | 89.535 | 99.315 | finish-break-3 | -2 | -17.7 | -12.4 | third break |
| 53.2 | 0 | 90.011 | 99.791 | finish-break-4 | -2 | -17.1 | -11.6 | fourth break |
| 53.3 | 0 | 90.487 | 100.267 | boss-fall | -2 | -24.9 | -15.4 | its legs go |
| 54.1 | 0 | 91.440 | 101.220 | finish-break-5 | -1 | -16.9 | -12.4 | fifth break |
| 54.3 | 0 | 92.392 | 102.172 | finish-break-1 | -12 | -27.0 | -15.7 | a far one |
| 54.4 | 0 | 92.869 | 102.649 | cannon-fire | -12 | -27.5 | -12.4 | a far one |
| 55.1 | 0 | 93.345 | 103.125 | button-press | -3 | -27.4 | -12.6 | the button strikes |
| 55.2 | 0 | 93.821 | 103.601 | button-press | -7 | -31.4 | -11.1 | the button skips |
| 55.3 | 0 | 94.297 | 104.077 | button-press | -11 | -35.4 | -14.8 | the button drops flat |
| 55.4 | 0 | 94.774 | 104.554 | finish-kneel | -8 | -50.7 | -15.1 | a small one for him |
