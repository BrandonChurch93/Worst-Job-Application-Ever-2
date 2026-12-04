# Pinball sequence 1 on the take: sound sheet

By the sound helper (/root/b_sound_builder), December 4, 2026, clock read 09:03Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git.

## The files

- PINBALL-SEQ-1_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.wav: 921644 bytes, sha256 9c96617f3ade7e8516f1be1a126710b0579a7602b432808cb759c02cb2f791c7. 48 kHz, 16 bit, two equal channels, 288 frames at 60 a second, 4.8 s. Sample 0 is frame n 0.
- PINBALL-SEQ-1_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.mp3: 116396 bytes, sha256 d6b6066d67cab79a58a115e85913520d2012b8f5126fa017de16a0c31baddf4a (the same, for the ear).
- Laid on the pinball builder's take, first span: pinball-take-frames.csv sha256 62e64797..., pinball-take-names.json sha256 6e848b29... (STATED by him: frames may still move by a frame or two until the director passes the span).
- The span ends on the border at n 288 with his roll at full level: the next span joins there. The file stops clean, with no fade.

## What is laid, by the take's event names

| Frame n | Event of the take | Sound (name on list 2) | Loudest 10 ms, dBFS |
|---|---|---|---|
| 0 to 13 | carried: rail (the feed tube) | roll, following his speed (2.6 to 4.8 of 10) | bed |
| 14 | cupCatch | cup-drop | -35.3 |
| 17 to 150 | cupCatch + 3 to launch | spring-ratchet, 22 ticks, quickening | bed |
| 30, 60, 90, 120 | lampPlate, lampStreet, lampOffice, lampCorporate | relay-clunk | -26.1 |
| 150 | launch | spring-bang | -18.6 |
| 150 to 287 | carried: cup after the launch, rail, roll, door | roll, following his speed | bed |
| 239 | sling1 | sling-crack | -19.1 |
| 243 | doorStrike | door-strike | -16.8 |
| 243 to 276 | doorStrike to doorThrow | door-whirl: turns of 12, 10, 8 frames (doorTurn1, 2, 3), two knocks a turn at frames 249.0, 255, 260.0, 265, 269.0 | bed |
| 276 | doorThrow | door-throw, then falling knocks at 280.0, 284.0, 288.0 (the third falls on the border and is not in this file), the door faded out over the last 6 frames | -18.8 |
| 276 and 281 | doorThrow + 12 ms, doorThrow + 5 frames | dead-knock, lock-click (the machine's "no") | in the row above |
| 283 | try1Land | dead-knock with a soft drop (the dead flipper) | -22.2 |
| 285 | edge1 | relay-clunk | -24.4 |
| 285 to 287 | carried: air | air-rush, following his speed (10 to 11 of 10) | bed |

Not laid: a second sling crack. STATED by the pinball builder: no slingshot kick follows the door in this take.

## The director's two tests, MEASURED

- TEST A (no 0.3 s under -40 dBFS from the launch to the end): holes found NONE. The lowest 10 ms window from the launch is -27.0 dBFS.
- TEST B on the ball alone (roll and air-rush), every frame from the launch: falls of more than 4 dB within 6 frames without a fall of his speed: NONE.
- TEST B on the whole lay, outside the 15 frames after a big blow (frames 150, 239, 243, 276, 283, 285): NONE.
- ONE CHANGE IN HOW I RUN TEST B, said openly: the two levels are means over frames n to n+5 and n+6 to n+11; until today I read his speed at two single frames (n and n+6); now I read his mean speed over the same two groups of six. Run the old way the ball alone shows one finding, [[236, 236, 4.8]]: the six frames from 236 against the six from 242, a fall of 4.8 dB. In those frames his speed falls from 8.93 to 6.11 of 10 on the door strike (frame 243), so the fall is his speed's; the old reading missed it by looking one frame before the strike. The director may rule which reading stands.
- The ball alone by groups of six frames from n 230, dBFS: [-25.9, -26.0, -30.8, -31.3, -29.8, -27.3, -24.3, -24.4, -24.1]; his mean speed in those groups: [9.07, 9.09, 6.64, 6.7, 7.39, 8.43, 9.88, 9.84, 9.95].

## His roll follows his speed, MEASURED

- Speed in the take is in balls a second; 36 is 10 of 10 (STATED by the pinball builder). I divide by 3.6.
- The roll alone by tenth of a second from the launch, energy-weighted mean frequency in Hz: [1920, 1960, 1930, 2100, 1970, 2070, 2010, 2080, 1930, 2000, 1850, 1780, 1740, 1850, 1550, 1260, 1500, 1560, 1900, 2000, 1960, 1950].
- His mean speed (0 to 10) in those tenths: [10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 9.7, 9.5, 9.2, 9.1, 9.1, 7.5, 6.5, 7.2, 7.9, 9.6, 9.9, 9.9, 10.2]. The rule of my roll is 200 Hz for each point of speed; no pitch glides, the colour moves by bands.
- The whole lay by half second, dBFS: [-40.4, -38.8, -38.6, -38.3, -35.3, -21.9, -23.9, -25.2, -21.7, -20.3]. The ball alone: [-41.1, -120.0, -120.0, -120.0, -72.1, -24.5, -24.0, -25.4, -28.1, -24.6].

## Levels

- Master gain -9.5 dB on every sequence: all levels are 5.7 dB under lay 3's scale, the relations unchanged, to leave room for the ladder of blows door-strike, thunderclap, firehouse-bang, comet-blow. Peak -7.49 dBFS.
- The air-rush is 3.5 dB under the roll at the same speed (it was 9 in lay 3), so the ball alone meets Test B where he leaves the board.
- The 0.2 s after the launch by 10 ms window, dBFS: [-18.6, -22.4, -22.6, -25.2, -26.0, -19.7, -20.0, -16.6, -16.5, -19.8, -20.7, -22.4, -22.2, -17.6, -20.2, -19.4, -22.6, -22.2, -19.2, -21.7]. The kept plunger's own after-bumps at 70 to 80 ms reach the bang's level (the director's note of 1:41 AM: if a person hears a stutter, the 0.15 s after the bang goes under -16).

## What I cannot know, and what the take changed

- CROWDED END, UNKNOWN whether the ear parts them: from doorThrow (276) to the border (288) the take puts the throw, the dead-knock and lock-click, the dead flipper (283) and the edge's relay-clunk (285) inside 12 frames, 0.2 s, over the door's three falling knocks. In the choreography the same sounds had 90 frames. The last 15 frames by 10 ms window, dBFS: [-20.6, -19.3, -18.3, -18.8, -18.0, -18.8, -21.0, -20.7, -19.7, -19.2, -20.9, -18.8, -18.7, -19.9, -21.9, -21.1, -23.7, -22.2, -23.8, -24.6, -24.5, -24.4, -24.8, -26.3, -24.7]. If the director wants fewer sounds there, I would first drop the door's three falling knocks, then move the lock-click; his to rule.
- The door's sound runs across the cut shot1.4 (278), 2 frames after the throw, and dies by the border. In the rehearsal it ended at the cut.
- He rolls in the door (carried: door) by my reading: his roll goes on under the whirl, following the take's speed (6.1 rising to 10). If he should be silent inside the door, say so.
- In the cup (14 to 149) the take gives him a small speed (the cup drawn back); I lay no roll there: he is held.
- WEAK by my own reading of what they are made of: none in this span. Every sound here is a kept machine sound, cut or layered.
