# Pinball sequence 1 on the take, lay 2: sound sheet

By the sound helper (/root/b_sound_builder), December 4, 2026, clock read 09:11Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git.

Lay 2 carries the director's six mends of 2:07 AM MT, rulings 2 (T13, T14) and the riders T16, T18, T22. It replaces lay 1 (wav sha256 9c96617f...).

## The files

- PINBALL-SEQ-1_LAY-2_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.wav: 921644 bytes, sha256 1eba8e62b43429f3514bb8fe0a05ebf8810616782ccb17ab51a8e5989ac4a39d. 48 kHz, 16 bit, two equal channels, 288 frames at 60 a second, 4.8 s. Sample 0 is frame n 0.
- PINBALL-SEQ-1_LAY-2_n0-to-287_ON-THE-TAKE_UNHEARD-by-any-person_take-62e64797.mp3: 116396 bytes, sha256 9995a250c9a6199e2b00a1fee1d23e63cdf1d1708a8941e1d020ea20857b2962 (the same, for the ear).
- Laid on the take: pinball-take-frames.csv sha256 62e64797..., names from pinball-take.json sha256 f1c9ce69... (the pinball builder's event list 1). The span ends on the border s02 (288) with his sound running: the next span joins there.

## What is laid, by the take's event names

| Frame n | Event of the take | Sound (name on my list) | Loudest 10 ms, dBFS |
|---|---|---|---|
| 0 to 287 | the whole span | room (the floor of room, mend 6) | -60.0, steady |
| 0 to 13 | carried: rail (the feed tube) | roll, following his speed (2.6 to 4.8 of 10) | bed |
| 14 | cupCatch | cup-drop | -35.2 |
| 17 to 150 | cupCatch + 3 to launch | spring-ratchet, 22 ticks, quickening | bed |
| 30, 60, 90, 120 | lampPlate, lampStreet, lampOffice, lampCorporate | relay-clunk | -26.1 |
| 42 | lampPlate + 12, MY STAND-IN FRAME for the ring's flicker on the right Street flipper (T18) | electric-tick, faint | -43.0 |
| 150 | launch | spring-bang, one blow | -16.1 |
| 150 to 287 | carried: cup after the launch, rail, roll, door | roll, following his speed | bed |
| 239 | sling1 | sling-crack (kept sling.2: one crack, no second bump) | -22.0 |
| 243 | doorStrike | door-strike | -15.8 |
| 243 to 276 | doorStrike to doorThrow | door-whirl: turns of 12, 10, 8 frames, two knocks a turn at frames 249.0, 255, 260.0, 265, 269.0 | bed |
| 276 | doorThrow | door-throw, the peak of the door; the whirl falls away after it | -12.8 |
| 283 | tipTouch | dead-knock with a soft drop (the dead flipper's tip) | -17.9 |
| 285 to 287 | carried: air | air-rush, following his speed | bed |

Dropped by ruling T13: the door's falling knocks, the dead-knock and lock-click at the throw, the relay-clunk at edge1. Not laid: a second sling crack (shot 1.4 is cut).

## The six mends, MEASURED

1. THE DOOR'S FIRST TURN: the lay in the 9 frames after the strike stands 3.7 dB over the lay before the sling ([-22.3, -26.0] dBFS); lay 1 stood 1 over (planner A's measure), lay 3 stood 3.7. The door by groups of 6 frames from the strike to the throw: [-19.1, -23.4, -22.8, -21.5, -19.7] dBFS.
2. THE THROW IS THE PEAK: by groups of 3 frames from 264 to 281: [-20.8, -19.9, -19.4, -20.2, -15.2, -22.9] dBFS; the throw's group (276 to 278) is the fifth and stands 4.2 dB over the loudest group before it. By 10 ms window: the throw -12.7, the loudest window of the 12 frames before it -17.6, the strike -15.8 dBFS. 5 ms windows from 273 to 279: [-21.8, -21.1, -22.3, -19.5, -22.4, -17.8, -20.4, -20.1, -18.2, -21.2, -13.2, -12.3, -20.2, -13.5, -17.6, -13.9, -17.1, -15.0, -19.0, -17.2]. Loudest 10 ms window between the throw and the border: -17.9 dBFS (the dead flipper's knock). The throw is a kept drop-target with a low body under it, raised 9.6 dB.
3. THE LAUNCH IS ONE BLOW: the bang -16.1 dBFS; the loudest 10 ms window from 40 to 250 ms after it -22.9 dBFS, 6.8 dB under. The kept plunger is cut 24 dB from 45 ms on; what sounds after the bang is his roll (the ball alone reaches -23.1 dBFS there). By 10 ms window: [-16.1, -19.9, -20.2, -22.5, -24.9, -25.6, -24.6, -23.7, -23.4, -24.5, -24.0, -23.5, -23.8, -24.2, -24.3, -23.5, -24.3, -24.2, -22.9, -24.7, -24.1, -23.8, -23.5, -24.4, -24.7].
4. THE SLINGSHOT: the bump at n 241 was the kept sling.1's own loudest part, 40 ms after its start; it is replaced by kept sling.2, whose loudest part is its start. The crack -22.0 dBFS, the door's strike -15.8: 6.2 dB under. 5 ms windows from frame 238 to 244: [-25.8, -25.7, -25.7, -25.9, -23.3, -21.2, -23.1, -21.9, -22.2, -24.7, -26.2, -24.3, -25.9, -26.7, -26.3, -28.4, -28.6, -22.8, -16.6, -20.1, -14.6, -19.2, -13.9].
5. THE END: 10 ms windows from 276 to 288: [-12.8, -15.6, -15.3, -15.9, -18.0, -22.6, -22.5, -22.6, -23.0, -23.7, -24.0, -24.1, -17.9, -21.4, -23.0, -26.9, -25.3, -25.0, -26.5, -24.8] dBFS. The dead flipper's knock -17.9 dBFS over a bed of -24.4: 6.5 dB over (planner A asked 6). Each of the two rises over what surrounds it; the landing (288) is sequence 2's.
6. THE FLOOR OF ROOM: -60.0 dBFS, steady, under the whole span and, by T22, dropping out nowhere. It is code noise in the colour of the kept room-tone. The kept room-tone itself is not used: MEASURED, it carries seven narrow lines (1,400 to 5,800 Hz, each about 40 dB over its neighbours), which is a pitch. The lowest 10 ms window in the cup is now -67.4 dBFS (lay 1: -97 to -130). Whether -60 is "not heard as a sound" is UNKNOWN; say a level and I set it.

## The tests, MEASURED

- TEST A (no 0.3 s under -40 dBFS from the launch): holes NONE; lowest 10 ms window -28.5 dBFS.
- TEST B, the ball alone, every frame (speed read over the same two groups of six, T14): NONE. The whole lay outside the 15 frames after a big blow (150, 239, 243, 276, 283): NONE.
- The roll alone by tenth from the launch, mean frequency Hz: [1920, 1960, 1930, 2100, 1970, 2070, 2010, 2080, 1930, 2000, 1850, 1780, 1740, 1850, 1550, 1260, 1500, 1560, 1900, 2000, 1960, 1950]; his mean speed in those tenths: [10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 9.7, 9.5, 9.2, 9.1, 9.1, 7.5, 6.5, 7.2, 7.9, 9.6, 9.9, 9.9, 10.2].
- Peak -3.34 dBFS at the master gain of -9.5 dB.

## Said openly

- THE RING'S TICK AT THE THROW (T16) IS LEFT OUT: by measure it cannot be told from the throw. In the 20 ms it would sound, the tick lies under the rest of the lay in every octave, at its best by 14.4 dB (8 kHz) and 16.4 dB (4 kHz). The director's word was: if it cannot be told there, leave it out and say so.
- THE RING'S TICK IN SHOT 1.1 (T18) sits on frame 42, lampPlate + 12: a stand-in of mine. The frame his tip passes the right Street flipper is pin_s01's or the lens builder's to name. Its level is -43.0 dBFS; the ratchet ticks beside it read [-29.6, -36.6].
- THE LADDER OF BLOWS MOVED: the throw (-12.8 dBFS) now stands over the door's strike (-15.8, raised 1 dB) and over the thunderclap as rehearsed (-13.6). When sequence 2 is laid on the take the clap, the firehouse bang and the comet blow go up over it, or the master gain comes down; UNKNOWN which until then.
- The launch's bang is raised 2.5 dB so that it stands 6 dB over his roll, which begins on the same frames at full speed.
- He rolls in the door by my reading (carried: door): his roll goes on under the whirl, following the take's speed.
- The true silence of the flight is struck from my list by T22; list 3 of the names will say so.
