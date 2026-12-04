# The pinball scene: the one list of sound names, list 3

Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read 09:15Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means a file exists and was measured; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz.

## What changed against list 2

- Every "hangs on" now gives the PINBALL BUILDER'S event names (his list 1 of 2:07 AM MT, camelCase, lists as cupHit.1, cuts as shot5.2, borders s01 to s05 and out). No sound name changed.
- STRUCK: lock-click (rulings 2, T13), true-silence and roar-return (T22 a).
- CHANGED USE: room is now the floor under the whole scene at -60.0 dBFS and drops out nowhere; dead-knock sounds only on tipTouch; relay-clunk no longer at edge1; sling-crack no longer in shot 1.4 (cut); electric-tick gains shot 1.1 (T18) and is not laid at doorThrow; door-whirl falls away after the throw (no falling knocks).

## How to use it

- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.
- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.
- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name.

## The list (54 names: 16 beds, 33 shots, 5 marks)

| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |
|---|---|---|---|---|---|
| roll | bed | 1.2 to 5.6, wherever he rolls on the board | carried: roll, rail, door (and the cup from launch); his speed | grains of kept ramp-roll, tube-run, carpet-roll; level and colour follow his speed | MADE, laid on the take in sequence 1 |
| roll-tube | bed | 4.2 (the coil), 5.6 (the tube ride) | carried: in a tube; his speed (coilIn to coilOut; tubeIn to out) | kept tube-run, following his speed | TO MAKE |
| roll-wire | bed | 4.1, 4.2, 5.1 | carried: on the wire; his speed (wireOn, wireOn2) | kept ramp-roll, thinned, following his speed | TO MAKE, WEAK |
| air-rush | bed | every fall and flight | carried: air; his speed | code noise, following his speed | MADE, laid on the take in sequence 1 |
| rail-screech | bed | 2.5 | chuteRail.1 to houseMouth | kept tube-run, the band from 2,500 to 7,000 Hz, rising in level only, no rising pitch | MADE in rehearsal, WEAK |
| fire-roar | bed | 3.1 to 5.6 | from houseKick to out; follows his speed (and the rate in 3.3); its stages are the marks roar-* below; in the flight it falls and rises by his speed alone (T22) | kept fire and air sounds in grains, following his speed | MADE in rehearsal, WEAK |
| coal-crackle | bed | 4.4 | from steelHit.3 to click3 | kept sizzle in grains | TO MAKE, WEAK |
| room | bed | the whole scene | s01 to out, dropping out nowhere (mend 6 of 2:07 AM, T22); -60.0 dBFS | code noise in the smoothed colour of the kept room-tone (the kept file itself is not used) | MADE, laid on the take in sequence 1; marked for the first ear |
| wind | bed | 5.2 (the flight) | from shot5.2 to hqStrike | code noise, no whistle | TO MAKE, WEAK |
| spring-ratchet | bed | 1.1 | cupCatch + 3 frames to launch, quickening | ticks of kept crank-turn | MADE, laid on the take in sequence 1 |
| spring-wind | bed | 3.1, 4.5 | houseSlam to houseKick; doorLit to click3 | ticks of kept crank-turn and dial-wind, tightening | MADE in rehearsal |
| reel-tick | bed | 2.1 to 2.3 | officeLand to tripleKick, quickening; never more than 12 a second | kept reel-stop, cut to 35 ms | MADE in rehearsal |
| door-whirl | bed | 1.3 | doorStrike to doorThrow; two knocks a turn (doorTurn1, 2, 3); it rises to the throw and falls away after it | code noise, kept drop-target and keys-shuffle | MADE, laid on the take in sequence 1 |
| payout | bed | 5.5 | windowFirst, falling away from tubeIn | kept reels-spin, coins, the cup kickers | TO MAKE |
| cup-drop | shot | 1.1 | cupCatch | kept ball-drop | MADE, laid on the take in sequence 1 |
| relay-clunk | shot | 1.1 (four banks), 2.5, 5.1, 5.2 | lampPlate, lampStreet, lampOffice, lampCorporate; edge2; burstStreet, burstOffice, burstCorporate. NOT at edge1 (T13) | kept pin-kick, low, with kept reel-stop | MADE, laid on the take in sequence 1 |
| spring-bang | shot | 1.2 | launch; one blow | kept plunger and pin-kick | MADE, laid on the take in sequence 1 |
| sling-crack | shot | 1.2, 3.2, 4.2 (two), 4.3 | sling1 (6 dB under the door-strike); slingHazard; bank.1, bank.2; kickBack | kept sling.1 and sling.2 by turns | MADE, laid on the take in sequence 1 |
| door-strike | shot | 1.3 | doorStrike | kept doors-slam, pin-kick, slab-drop, session-expired | MADE, laid on the take in sequence 1 |
| door-throw | shot | 1.3 | doorThrow; the peak of the door | kept drop-target and pin-kick | MADE, laid on the take in sequence 1 |
| dead-knock | shot | 1.3 | tipTouch (the dead left Corporate flipper's tip); 6 dB over the bed. NOT at the throw (T13), NOT in 3.3 (R7) | kept flipper.1 without its crack | MADE, laid on the take in sequence 1 |
| cup-kicker | shot | 2.1, 2.3 | cupHit.1 to cupHit.N; the event's id (the cup) picks one of three kickers | kept stamp (thump) with kept pin-bumper, pin-kick or scoop-kick (clack) | MADE in rehearsal |
| coin | shot | 2.1 | each pop of coins | kept pin-coins | MADE in rehearsal |
| thunder-crack | shot | 2.3 | cupHit.N from stormStart, at most six a second | kept arena-split, bolt-hit, slab-slam layered | MADE in rehearsal, WEAK |
| thunderclap | shot | 2.4 | tripleKick | the same with kept big-fire, doors-slam, slab-drop; 0.55 s long | MADE in rehearsal, WEAK |
| electric-tick | shot | 1.1, 2.4 | the ring's start in 1.1: an event of the take that pin_s01 proposes and the pinball builder names (frame 42 stands in), kept 6 frames clear of any ratchet tick (the director, 2:14 AM); ring2-on in 2.4 (pin_s02's: tripleKick or try2Pass plus his number); faint. NOT at doorThrow: by measure it cannot be told from the throw | the first 20 ms of kept flasher | MADE, laid on the take in sequence 1 |
| firehouse-slam | shot | 3.1 | houseSlam | kept doors-slam | MADE in rehearsal |
| firehouse-bell | shot | 3.1 | houseSlam + 1 and + 7 frames; struck twice, the only bell of the scene | kept pin-bell, twice | MADE in rehearsal |
| house-thump | shot | 3.1 | houseThump.1, houseThump.2 | kept stamp and slab-drop, low | MADE in rehearsal |
| firehouse-bang | shot | 3.1 | houseKick | kept slab-slam, doors-slam, pin-kick layered | MADE in rehearsal |
| fire-whoomph | shot | 3.1, 4.3 | houseKick; signHit | kept big-fire, low, with code noise | MADE in rehearsal, WEAK |
| loans-blow | shot | 3.2 | loansBlow; duller | kept slab-drop and stamp, low | MADE in rehearsal |
| click | shot | 3.3, 4.4, 4.5 | click1; click2; click3. 24 thousandths of a second; every other sound drops under it for those frames; outside the ladder | the free trial click | MADE, confirmed by measure on the test lay |
| flipper-crack | shot | 3.3, 4.5 | click1 + 30 ms; click3 + 30 ms | kept flipper.1 whole | MADE in rehearsal |
| flipper-rise | shot | 4.4 | click2 | kept flipper.2, low and soft | TO MAKE |
| fire-jet | shot | 4.5 | click3, with the flipper-crack | kept big-fire and code noise | TO MAKE, WEAK |
| sign-blow | shot | 4.3 | signHit | kept pin-target and slab-drop | TO MAKE |
| doors-bang | shot | 4.3 | houseDoors; once | kept doors-slam and healthbar-drop | TO MAKE |
| launch-clack | shot | 4.3 | steelOut.1, steelOut.2, steelOut.3 | kept lever-pull | TO MAKE |
| steel-on-glass | shot | 4.3 | steelHit.1, steelHit.2, steelHit.3; one rhythm, the third the heaviest, nothing after it | kept healthbar-drop, ball-drop and pin-target layered | TO MAKE, WEAK |
| plunk | shot | 4.4 | steelDrain.1, steelDrain.2, steelDrain.3 | kept firehouse-take | TO MAKE |
| glass-break | shot | 5.1 | coilSmash | layered from kept sounds; made last | TO MAKE, WEAK |
| comet-blow | shot | 5.4 | hqStrike; the blow of the scene, one blow, the loudest thing in the scene | kept slab-slam, doors-slam, big-fire, slab-drop layered | TO MAKE |
| door-rattle-torn | shot | 5.4 | hqStrike to doorTorn; no knock and no lock | the door-whirl, torn off at door.torn | MADE in rehearsal |
| steel-and-glass | shot | 5.4 | doorTorn, hqDoorsIn | layered from kept sounds; made last | TO MAKE, WEAK |
| fire-hiss | shot | 5.6 | shot5.6: the fire going out | kept sizzle | TO MAKE |
| bowl-roll | bed | 5.6 | after out, on the old page's frames: he enters the bowl to his rest; two laps, slower each lap (frames from the pinball builder with span 5) | the roll (its engine is made), following his speed | TO MAKE |
| flop | shot | 5.6 | after out: his rest in the bowl (frame from the pinball builder with span 5) | kept letter-drop or paper-slide, soft | TO MAKE |
| cooling-ticks | bed | 5.6 | after out: from his rest to played 5400; quiet, not silence | kept ui-tick or the trial click, sparse, slowing, no even rhythm | TO MAKE, WEAK |
| gap-of-air | mark | 2.4, 5.4 | tripleAir to tripleKick; hqAir to hqStrike: six frames | NO SOUND: every sound but his own (roll, air-rush, fire-roar) is cut for these frames | MADE in rehearsal |
| machine-cut | mark | 2.4, 4.4 | after tripleKick; lampsOut | NO SOUND: every sound of the machine is cut; his roll stays (in 4.4 also coal-crackle and room) | MADE in rehearsal |
| roar-duck | mark | 4.3 | steelHit.3 | the fire-roar falls to the coal-crackle | TO MAKE |
| roar-breath | mark | 4.5 | click2 to click3 | the fire-roar swells | TO MAKE |
| roar-full | mark | 4.5, 5.1 | click3; s05 (fiercer) | the fire-roar at its full level | TO MAKE |

## Struck

- lock-click: struck by rulings 2, T13: the lock's click is dropped from the end of sequence 1 and stood nowhere else.
- true-silence: struck by T22 (a): no cut to silence in the flight; the roar falls and rises by his speed alone.
- roar-return: struck with it: there is no silence to return from.
- wire-twang: struck by the director (lens notes 2, point 14): a twang is a tone.
- slow-bend and fire-low: no sound of their own: roll and fire-roar bend on the take's rate (R8), in level and colour, frame by frame, with no gliding pitch; the cue file needs no row.
- a stapler, a hum under the blackout, a knock or a lock at the last blow, any bell but the firehouse's: struck by the director's rulings.
- the kept room-tone as a file: my own choice, said to the director: it carries seven narrow lines (MEASURED); the floor of room is code noise in its smoothed colour instead.

## Rules that hold for every lay

- His roll never breaks off while he rolls (Test A: no 0.3 s under -40 dBFS; Test B: his own sound may not fall by more than 4 dB within 6 frames unless his speed falls, his speed read as the mean of the same two groups of six, T14).
- The click: every other sound drops under it for its frames.
- THE LADDER OF THE BIG BLOWS (the director, 2:14 AM MT, replacing his ladder of 2:11), by THREE-FRAME LEVEL in dBFS: the launch (spring-bang) -19.7, the door-strike -17.2, the door-throw -15.2 (these three MEASURED by planner A on lay 2); then the thunderclap about -13, the firehouse-bang about -11, the comet-blow about -9 and the loudest thing in the scene; the sign-blow, the third steel-on-glass and the coil's smash (glass-break) lie between the bang and the comet-blow and none of them over it. The steps are made by length and low body; the master gain is not brought down; peaks are held under -1 dBFS in code. The clicks stand outside it. Whether steps of 2 dB are heard as bigger is UNKNOWN until heard.
- The floor of room lies under everything and drops out nowhere.
- WEAK means: by my own reading of what it is made of, it may not read as the named thing. Glass, thunder, fire and wind are the weak ones; the three breakings are made last.
