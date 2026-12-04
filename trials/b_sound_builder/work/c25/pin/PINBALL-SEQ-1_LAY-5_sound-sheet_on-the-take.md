# Pinball sequence 1 on the take, lay 5: sound sheet

By the sound helper (/root/b_sound_builder), December 4, 2026, clock read 09:38Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git. It stays out of the rough pass until the director says otherwise (STATED by him, 2:30 AM MT).

Lay 5 replaces lay 4 (wav sha256 502433ad...). It is the director's mend of 2:30 AM MT laid on the take's new head 763dbe78 (STATED by the pinball builder): frames csv sha256 6d1f585f..., pinball-take.json 3ff2cc11..., span 1 of 286 frames (4.767 s), n 0 to 285. Every cue hangs on a name of the take, none on a frame number of mine.

## The names it hangs on, MEASURED from the take

cupCatch 14, lampPlate 30, ringStreet 39, lampStreet 60, lampOffice 90, lampCorporate 120, launch 150, sling1 237, doorStrike 241, doorTurn1 to 3 [253, 263, 271], doorThrow 274, tipTouch 280, edge1 282, officeLand 286. Carried runs: [['rail', 0, 13], ['cup', 14, 152], ['rail', 153, 229], ['roll', 230, 240], ['door', 241, 273], ['roll', 274, 281], ['air', 282, 285]].

## The mend of 2:30 AM: the hand-over from roll to air, MEASURED

- No frame from the throw (274) to the landing reads under -23 dBFS. Frame by frame, dBFS: {'274': -14.1, '275': -15.3, '276': -15.4, '277': -20.4, '278': -22.4, '279': -22.7, '280': -20.3, '281': -22.7, '282': -22.8, '283': -22.0, '284': -22.8, '285': -20.9}. Lowest frame -22.77.
- The lift is laid at this one place only, on the roll and the air together, in dB by frame: {'279': 0.4, '280': 0.6, '281': 2.3, '282': 3.4}; every other frame of the lay has none. No other start or stop of the roll is touched.
- The lowest 5 ms window from the throw to the landing is now -24.32 dBFS (lay 4: one at -26.9). The rule was given by frame; by 5 ms window two or three still read under -23, said openly.
- Mend B stands: the bed from throw plus 3 to the edge -22.1, from the edge to the landing -22.0 dBFS. The roll's lift at the end is 4.0 dB; sequence 2 must take the roll up at that height, and the join is measured when sequence 2 is laid.

## The ladder, by three-frame level, MEASURED: it did not move

- launch -19.7, the door's strike -16.9, the throw -14.9 dBFS. Master gain -9.5 dB, not lowered. Peak of the file -3.73 dBFS.
- The throw's three frames stand 4.53 dB over the loudest three-frame group of the nine frames before it. By 10 ms window: throw -13.2, loudest in the 12 frames before -17.7, strike -15.3.
- The sling's crack -21.4 against the strike -15.3 by 10 ms window. Three-frame groups from the strike to the throw: [-16.9, -21.3, -21.6, -21.6, -21.3, -20.3, -21.9, -19.5, -19.4, -21.3, -20.0, -14.9].

## The door's five knocks, MEASURED

- Knocks at [247, 253, 258, 263, 267] (two a turn, turns of 12, 10, 8 frames, the last knock is the throw itself). Over their whirl: [4.1, 4.1, 4.1, 4.3, 4.3] dB, read as the loudest of the knock's first three 5 ms windows over the median of the 12 windows before and the 5 after. That is my rebuilding of planner A's reading (on lay 4 I read 4.1, 4.0, 4.0, 4.0, 4.1 where he read 4.7, 3.8, 4.0, 4.1, 3.7). His measure decides.
- SAID OPENLY: the whirl is band-passed noise drawn by code, and on the new turns the draw of lays 2 to 4 swelled by itself 4.6 dB at the fourth knock's place, so no knock there could read 4.0. I drew the noise afresh (draw 11 in place of 7): same band, same level law, other samples. With no knocks in it the new whirl reads [0.7, 0.9, 0.6, 2.5, 1.7] at the five places. Whether the two draws differ to the ear is UNKNOWN.
- Each knock alone, 5 ms peak: [-19.4, -20.4, -18.1, -21.9, -17.6] dBFS.
- The whirl's level law at strike, turn 1, turn 2, throw: [-15.0, -13.0, -13.7, -13.6] dB (lay 4: -15.0, -13.0, -13.1, -13.0). It is 0.6 dB lower at the throw than in lay 4, so that the throw keeps 4 dB over what stands before it with the ladder unmoved. The first turn reads 2.4 dB over the roll of frames 226 to 234 (he now comes to the door at speed 10.0 and turns at 6.5).

## The dead flipper's knock at tipTouch, MEASURED

- 8 ms, dry. Three-frame level -21.8 dBFS, 2.09 dB under the launch (the rule: at least 2).
- Its 5 ms peak -18.3 dBFS stands 4.4 dB over the bed of its own three frames and 3.8 over the bed from throw plus 3 to the edge. Lay 4 had 6.1 and 5.0. It is less because the bed under it now stands higher by the hand-over mend and the level rule holds the knock; the bed was not lowered for it (STATED rule: 6 dB if you can, less if the level asks it).
- Nothing else sounds at tipTouch: no ring's tick there (rulings 3, points 1 and 2).

## The ring's tick and ringBefore, MEASURED

- One electric tick at ringStreet (39), 10 ms level -42.1 dBFS. It is behind ringBefore: the twin file is the same lay without it and differs in frames [39, 40] only.
- The ratchet starts 2.5 frames after cupCatch; its ticks nearest the ring fall at [32.6, 45.5], so each is over 6 frames clear of it. All ratchet ticks: [18.3, 32.6, 45.5, 57.1, 67.5, 76.9, 85.4, 93.0, 99.9, 106.0, 111.6, 116.6, 121.1, 125.1, 128.7, 132.0, 135.0, 137.6, 140.0, 142.4, 144.8, 147.2].

## Tests and floor, MEASURED

- Test A (no hole): [] (empty is clean). Test B on the roll alone: []; on the whole lay outside the 15 frames after a big blow: [].
- Floor of room -60.0 dBFS, added after the master gain; lowest 10 ms window of the file -67.4 dBFS; no true silence.
- Lay by half second, dBFS: [-40.4, -38.7, -38.6, -38.3, -34.4, -23.3, -23.9, -23.7, -20.3, -19.2].

## Rulings 3 as they touch this lay, STATED by the director, kept

- Point 10: no launch clacks. Point 7: the lamp banks' relay clunks sound on lampPlate, lampStreet, lampOffice, lampCorporate here; the Street's clunk of sequence 5 is left out there. Points 6 and 14 b bind sequences 4 and 5 and are kept when those are laid: no thinning before the last blow, and my last lay ends on out with a hand-over into today's own sound.

## UNKNOWN, for the first ear

- Whether the 100 Hz body under the throw reads as weight or as a buzz. Whether the lift at the hand-over is heard as a swell. Whether the fresh draw of the whirl is told from the old one. All of how it sounds.
- In planner A's words, by the director's order of 2:35 AM MT (MEASURED by planner A, STATED to me): (1) the dead flipper's knock is not lost but thin: about 4.9 dB over its bed in one 5 ms window, and a bump at frame 285 comes within 2 dB of it.
- (2) On the new take he arrives at the door louder, so the door's first nine frames stand 2.3 dB over the roll, not 4.6, and are told apart by colour (the whirl an octave duller): UNKNOWN whether the first turn is heard as the door taking him or as his roll going dull. If a first ear says dull, the mend is in the colour of the first turn (a hard start on doorStrike's own frame), not in its level.
- The director's word of 2:35 AM MT: lay 5 stands, no lay 6 (STATED).

## Planner A's figures beside mine (the director's order of 2:37 AM MT), each with its window named

- MEASURED by planner A on wav 289d8801 (STATED to me by the director); his verdict is unchanged, lay 5 stands.
- The lowest 5 ms window from the throw to the landing. Mine above, -24.32 dBFS, is on a grid of 5 ms windows counted from the file's first sample. His: -25.5 dBFS on a grid counted from the throw's frame, and -26.2 with the window slid in half-millisecond steps. MEASURED again by me with his windows: -25.5 (at frame 284.5) and -26.1 slid by half a millisecond, -26.2 slid by one sample (at frame 282.2). His are the truer; no whole frame reads under -23 by either of us.
- The lowest 10 ms window after the launch. Mine: -25.8 dBFS on a grid from the file's first sample. His: -25.8 to -26.5 by where the grid starts, at frame 240. MEASURED again by me: -25.8, -26.2 and -26.5 with the grid moved by 0, 5 and 6.7 ms, all at frame 240.
- The brightness of the door's three turns (his measure, mean frequency): 743, 824, 1,211 Hz (he corrects his own 730, 1,060, 1,220). The roll before the sling: 1,987 Hz. My sheet gives no figure of this kind for the turns; my roll reads about 1,930 to 2,090 Hz by tenth of a second before the door (seq1.json, 'roll hz by tenth', a window of 100 ms on the roll alone).

## Files

- PINBALL-SEQ-1_LAY-5_n0-to-285_ON-THE-TAKE_UNHEARD-by-any-person_take-6d1f585f.wav: 915,244 bytes, sha256 289d8801eb39689dcd43e811d83d193fee9133e380e2f7c3786a6c7697859b66
- PINBALL-SEQ-1_LAY-5_n0-to-285_ON-THE-TAKE_ringBefore-OFF_without-the-rings-tick_UNHEARD-by-any-person_take-6d1f585f.wav: 915,244 bytes, sha256 9377c5f032a23013e316e3ba2f48d31e10e7557630c60515951878d24e1dfb46
- PINBALL-SEQ-1_LAY-5_n0-to-285_ON-THE-TAKE_UNHEARD-by-any-person_take-6d1f585f.mp3: 115,820 bytes, sha256 52cf81848aca0835ed76008e1e41b3fb052e3dade57e94a11de8bf3a50c345a8
- seq1.json (every number above): 7,004 bytes, sha256 5c5dc5d85d5c75ac554285a77fc2ffc7f1eb575dbacb46ccebe3256ba83f8b22
