# Pinball sequence 1 on the take, lay 3: sound sheet

By the sound helper (/root/b_sound_builder), December 4, 2026, clock read 09:19Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git.

Lay 3 is lay 2 with the director's two mends of 2:14 AM MT (A: the first turn; B: the bed after the throw) and the ring's tick moved 6 frames clear of the ratchet. It replaces lay 2 (wav sha256 1eba8e62...). Nothing else is changed.

## The two mends of 2:14 AM, MEASURED

A. THE FIRST TURN: the whirl of the first turn is raised 2.0 dB (its level now runs -15 at the strike, -13 at the first turn, -12.9 at the second, -12 at the throw; before: -17, -15, -13.5, -12). By planner A's reading, frames 246 to 254, the door now stands 4.6 dB over the roll before the sling (lay 2: 2.8); frames 248 to 253 each: [2.8, 7.0, 4.1, 3.9, 3.8, 2.8] dB over that roll (lay 2: 1.9, 3.4, 2.1, 2.1, 2.4, 1.2). The knock at 249 is raised 9.0 dB. Read three ways [loudest 5 ms window over the median 5 ms window round it; over the mean round it; its frame over the two frames each side], the knocks stand: 249: [3.9, 3.8, 3.3]; 255: [2.1, 2.1, 0.8]; 260: [3.5, 3.2, -0.4]; 265: [2.1, 2.0, 1.4]; 269: [3.2, 3.5, 0.6] dB. Said openly: by my three readings the LATER knocks stand 2 to 3.5 over and by the frame reading under 1.5; I could not rebuild planner A's 3 to 4 for them, so my reading of the first knock may be stricter or looser than his. The later knocks are not touched.
B. THE BED AFTER THE THROW: his roll and his air are lifted over their speed law by 2.2 dB from 279 to 284 and 4.1 dB from 285 to 287 (rising from 0 at the throw). The bed (the lay without the dead flipper's knock) by groups of 3 frames from 276: [-14.9, -21.2, -22.6, -22.6] dBFS; the bed 279 to 282 and 285 to 287: [-21.4, -22.6] dBFS; the whole lay there: [-21.4, -21.9] dBFS (lay 2: -23.2 and -25.6). His roll at 10 of 10 in the door reads -24.2 dBFS; his speed 276 to 287: [9.8, 9.9, 9.9, 9.9, 10.0, 10.0, 10.1, 9.8, 9.8, 9.9, 10.3, 11.0] of 10. Said openly: this lift is a number added for this stretch, not his speed law; sequence 2 opens at 288 on his roll by the law alone, which at the same speed lies 0.6 dB under the lifted air (the air's law is 3.5 under the roll). The join is to be measured across the border when sequence 2 is laid. The lift of 279 to 284 is larger than the first group needs because the group 282 to 284 holds the 20 ms where roll hands over to air.
- Followed from mend B: the dead flipper's knock is held 6 dB over the lifted bed, so it rose: -15.8 dBFS by 10 ms window over a bed of -22.1 (lay 2: -17.9 over -24.4). By three-frame level it reads -19.3 dBFS, which is 0.4 dB OVER the launch (-19.7): it stands outside the ladder, but say if it must lie under the launch and I take the 6 dB down to fit.
- THE LADDER by three-frame level (ruling 1 of 2:14 AM): launch -19.7, door-strike -16.9, door-throw -14.9 dBFS (planner A on lay 2: -19.7, -17.2, -15.2; the strike and the throw each rose 0.3 with the first turn). The master gain is unchanged (-9.5 dB); peak -3.07 dBFS, held under -1 in code.

## The files

- PINBALL-SEQ-1_LAY-3_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.wav: 921644 bytes, sha256 a706d19dff0c22774c1482630809a1f0571471142148b11031f59311d9d91ff4. 48 kHz, 16 bit, two equal channels, 288 frames at 60 a second, 4.8 s. Sample 0 is frame n 0.
- PINBALL-SEQ-1_LAY-3_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.mp3: 116396 bytes, sha256 f730d0385162d068edf8241b0165b5b61e8a5c366bd508251bffdce4d57ffc55 (the same, for the ear).
- Laid on the take: pinball-take-frames.csv sha256 62e64797..., names from pinball-take.json sha256 f1c9ce69... (the pinball builder's event list 1). The span ends on the border s02 (288) with his sound running: the next span joins there.

## What is laid, by the take's event names

| Frame n | Event of the take | Sound (name on my list) | Loudest 10 ms, dBFS |
|---|---|---|---|
| 0 to 287 | the whole span | room (the floor of room, mend 6) | -60.0, steady |
| 0 to 13 | carried: rail (the feed tube) | roll, following his speed (2.6 to 4.8 of 10) | bed |
| 14 | cupCatch | cup-drop | -35.2 |
| 17 to 150 | cupCatch + 3 to launch | spring-ratchet, 22 ticks, quickening | bed |
| 30, 60, 90, 120 | lampPlate, lampStreet, lampOffice, lampCorporate | relay-clunk | -26.1 |
| 40 | MY STAND-IN FRAME for the ring's flicker on the right Street flipper (T18): the nearest to lampPlate + 12 that lies 6 frames clear of every ratchet tick | electric-tick, faint | -43.0 |
| 150 | launch | spring-bang, one blow | -16.1 |
| 150 to 287 | carried: cup after the launch, rail, roll, door | roll, following his speed | bed |
| 239 | sling1 | sling-crack (kept sling.2: one crack, no second bump) | -21.7 |
| 243 | doorStrike | door-strike | -15.4 |
| 243 to 276 | doorStrike to doorThrow | door-whirl: turns of 12, 10, 8 frames, two knocks a turn at frames 249.0, 255, 260.0, 265, 269.0 | bed |
| 276 | doorThrow | door-throw, the peak of the door; the whirl falls away after it | -12.5 |
| 283 | tipTouch | dead-knock with a soft drop (the dead flipper's tip) | -15.8 |
| 285 to 287 | carried: air | air-rush, following his speed | bed |

Dropped by ruling T13: the door's falling knocks, the dead-knock and lock-click at the throw, the relay-clunk at edge1. Not laid: a second sling crack (shot 1.4 is cut).

## The six mends of 2:07 AM, MEASURED again on lay 3

1. THE DOOR'S FIRST TURN: the lay in the 9 frames after the strike stands 5.1 dB over the lay before the sling ([-20.9, -26.0] dBFS), by my first window, which takes in the strike's last frame; see mend A above for planner A's window. The door by groups of 6 frames from the strike to the throw: [-18.7, -21.3, -21.6, -21.0, -19.5] dBFS.
2. THE THROW IS THE PEAK: by groups of 3 frames from 264 to 281: [-20.4, -19.7, -19.3, -20.2, -14.9, -21.2] dBFS; the throw's group (276 to 278) is the fifth and stands 4.4 dB over the loudest group before it. By 10 ms window: the throw -12.5, the loudest window of the 12 frames before it -17.4, the strike -15.4 dBFS. 5 ms windows from 273 to 279: [-21.7, -21.0, -22.2, -19.4, -22.4, -17.8, -20.4, -20.1, -18.1, -21.2, -13.0, -12.1, -20.0, -13.1, -17.2, -13.6, -16.7, -14.6, -18.2, -16.8]. Loudest 10 ms window between the throw and the border: -15.8 dBFS (the dead flipper's knock). The throw is a kept drop-target with a low body under it, raised 9.9 dB.
3. THE LAUNCH IS ONE BLOW: the bang -16.1 dBFS; the loudest 10 ms window from 40 to 250 ms after it -22.9 dBFS, 6.8 dB under. The kept plunger is cut 24 dB from 45 ms on; what sounds after the bang is his roll (the ball alone reaches -23.1 dBFS there). By 10 ms window: [-16.1, -19.9, -20.2, -22.5, -24.9, -25.6, -24.6, -23.7, -23.4, -24.5, -24.0, -23.5, -23.8, -24.2, -24.3, -23.5, -24.3, -24.2, -22.9, -24.7, -24.1, -23.8, -23.5, -24.4, -24.7].
4. THE SLINGSHOT: the bump at n 241 was the kept sling.1's own loudest part, 40 ms after its start; it is replaced by kept sling.2, whose loudest part is its start. The crack -21.7 dBFS, the door's strike -15.4: 6.3 dB under. 5 ms windows from frame 238 to 244: [-25.8, -25.7, -25.7, -25.9, -22.9, -21.0, -22.7, -21.7, -21.9, -24.5, -26.0, -24.2, -25.8, -26.6, -26.2, -28.3, -28.5, -22.7, -16.5, -19.6, -14.6, -18.7, -13.5].
5. THE END: 10 ms windows from 276 to 288: [-12.5, -15.3, -15.0, -15.5, -17.5, -21.2, -21.1, -21.0, -21.0, -21.6, -21.9, -21.9, -15.8, -19.2, -20.7, -23.8, -21.7, -21.1, -22.5, -20.9] dBFS. The dead flipper's knock -15.8 dBFS over a bed of -22.1: 6.3 dB over (planner A asked 6). Each of the two rises over what surrounds it; the landing (288) is sequence 2's.
6. THE FLOOR OF ROOM: -60.0 dBFS, steady, under the whole span and, by T22, dropping out nowhere. It is code noise in the colour of the kept room-tone. The kept room-tone itself is not used: MEASURED, it carries seven narrow lines (1,400 to 5,800 Hz, each about 40 dB over its neighbours), which is a pitch. The lowest 10 ms window in the cup is now -67.4 dBFS (lay 1: -97 to -130). Whether -60 is "not heard as a sound" is UNKNOWN; say a level and I set it.

## The tests, MEASURED

- TEST A (no 0.3 s under -40 dBFS from the launch): holes NONE; lowest 10 ms window -28.4 dBFS.
- TEST B, the ball alone, every frame (speed read over the same two groups of six, T14): NONE. The whole lay outside the 15 frames after a big blow (150, 239, 243, 276, 283): NONE.
- The roll alone by tenth from the launch, mean frequency Hz: [1920, 1960, 1930, 2100, 1970, 2070, 2010, 2080, 1930, 2000, 1850, 1780, 1740, 1850, 1550, 1260, 1500, 1560, 1900, 2000, 1960, 1950]; his mean speed in those tenths: [10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 9.7, 9.5, 9.2, 9.1, 9.1, 7.5, 6.5, 7.2, 7.9, 9.6, 9.9, 9.9, 10.2].
- Peak -3.07 dBFS at the master gain of -9.5 dB.

## Said openly

- THE RING'S TICK AT THE THROW (T16) IS LEFT OUT: by measure it cannot be told from the throw. In the 20 ms it would sound, the tick lies under the rest of the lay in every octave, at its best by 14.8 dB (8 kHz) and 16.8 dB (4 kHz). The director's word was: if it cannot be told there, leave it out and say so.
- THE RING'S TICK IN SHOT 1.1 (T18) sits on frame 40: a stand-in of mine, moved from 42 so that it lies 6 frames clear of every ratchet tick (ruling 3 of 2:14 AM). The event is pin_s01's to propose and the pinball builder's to name; asked at 2:15 AM. Its level is -43.0 dBFS; the ratchet ticks beside it [frames, dBFS]: [[33.1, 46.0], [-29.6, -36.6]].
- By 10 ms window the throw reads -12.5 and the strike -15.4 dBFS. The ladder is now read by three-frame level; the thunderclap, the bang and the comet blow are set to it when their sequences are laid on the take.
- The launch's bang is raised 2.5 dB so that it stands 6 dB over his roll, which begins on the same frames at full speed.
- He rolls in the door by my reading (carried: door): his roll goes on under the whirl, following the take's speed.
- UNKNOWN, for the first ear (the director, 2:14 AM): whether the low body under the throw is heard as weight or as a buzz; whether the floor at -60 is heard at all; whether steps of 2 dB are heard as bigger.
