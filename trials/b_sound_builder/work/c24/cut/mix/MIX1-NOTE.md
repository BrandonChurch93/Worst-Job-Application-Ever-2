# Thursday's one mixed sound file, first mix, DRAFT (made 22:07Z, 2 December)

Not sent to anyone yet. Every frame is from wiring's CUTLIST of tip 6ef8d7ec (not a join). No sound was generated and nothing was spent.

## The two files (one for each list)

| | list | frames | samples | seconds | wav bytes | wav sha256 | flac bytes | flac sha256 |
|---|---|---|---|---|---|---|---|---|
| one-wait-mix1 | seven-and-wait | 13,924 | 11,139,200 | 232.067 | 66,835,244 | c668a114f75ed1d02bd723d8a12ee803595c63c11f699472a0818aae72ca3600 | 41,402,089 | 7c5a885513c0cc358f46d43f3e7aaf7e862371d4e7fb41201684cb614fcfa3ec |
| one-no-wait-mix1 | seven-no-wait | 13,856 | 11,084,800 | 230.933 | 66,508,844 | 16e3058e802ca79589d28fd9b3ac50982e274fbe9bcbeb0591830d2699c982a1 | 41,215,153 | 09ff463da9fd580a213d9cbcd8131da0ba3a21e4c829a8f34bd2beaf9b759ce4 |

48 kHz, 2 channels, 24 bits. The flac decodes to the same samples as the wav (MEASURED). Both: -14.03 LUFS, true peak -1.4 dB, one master over the whole film (MEASURED by the film's own measure).

## What is in it (MEASURED unless marked)

- 329 cues, each on the list frame of its event (329 of 329); 7 narrator lines, each on the list's first frame (7 of 7).
- The fight working mix (track, power-up, line 7, 95 fight sounds) laid at film frame 7008; found in the file at the expected sample at two places.
- Left out by rule: 281 cues of the old fight from film 42.1 (8477) to the frame before FIRE (12361), since the fight table's sounds stand there. Kept from the list in that span: power-down 11725, boss-fall 11725, finish-arms 12192.
- Left out until the Builder rules: the vacuum's 6 cues (vacuum-on 3222, vacuum-slip 3294, 3395, 3397, vacuum-lose 3397, ball-seal 3397). Wiring named a fault in the list there.
- Left out by standing rulings: boss-music, hold-music, step, the arrow's movement, pinball touch sounds and seen knocks (the list carries 0 of them).

## Stand-ins, said plainly (STATED by the stand-in table)

- Lines 1, 8 and 9: held takes with the approved words.
- Lines 2, 3, 5 and 6: held takes with the OLD words, for timing only. Line 6's held take lacks the first sentence.
- Line 7: only "But then they remember" is heard, from the working mix.
- N1, N3, N4, B1 and the shout: silent.
- Line 1's 7.80 s take and the power-up's 13 beats are stand-in figures (STATED by wiring).

## Logs

one-wait-mix1.log EXIT 0, one-no-wait-mix1.log EXIT 0, one-mix1-proof.log EXIT 0 (a first try of the proof ended EXIT 1 because the flac program is not on this machine; kept as one-mix1-proof-first-try-EXIT1.log).
