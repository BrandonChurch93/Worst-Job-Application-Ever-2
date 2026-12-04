# The pinball scene: the one list of sound names, list 5

Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read 10:11Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay or a rehearsal; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git. No voice, no music, no tuned scale, no rising tone, no hum or buzz, no twang.

## What changed against list 4 (span 2 lawful on head b5234ebc, STATED by the pinball builder at 3:06 AM MT; T33; rulings 4; choreography v3.3)

- Span 2 is not laid at this clock; its lay follows this list, and sequences 3 to 5 are laid again on the one clock (targets past 472) by the lead's word of 3:10 AM MT (STATED by the director).
- NEW, two names: ricochet-knock (ricochet.1 to ricochet.6; the id picks wall or standup target) and street-landing (streetLand).
- NEW USES: sling-crack also on slingOffice.1 to slingOffice.8 and on slingCrack (the right Street slingshot); dead-knock also on try2Pass (the left dead Office flipper's tip), with the ring's tick on that frame behind ringBefore.
- rail-screech is laid NOWHERE now: he touches no rail in the second fall and chuteRail.1 is gone (rulings 4, L: only on frames told, none made up). The name stays.
- THE CUPS: 27 cup blows; in the rattle from 393 to 431 they come about 2 frames apart, and a kicker sounds only on blows 4 frames or more apart. cupHit.27 on tripleKick takes the thunderclap.
- THE CLAP: try2Pass is 6 frames after tripleKick, so the thunderclap is 5 frames long (full for three, gone one frame before the knock). Its rung, about -13 dBFS, does not move.
- THE GAP: tripleAir to tripleKick is five frames on the take, and the take says he rolls through them; his roll goes on, the machine's sounds stop.
- NO SOUND, said openly: wireHop (469, the hop on the wire) has none of mine, because a twang is forbidden; a dry spark tick can be laid there if the director says so.
- No name is struck. No other name changed. Spans 3 to 5 are stand-in targets on the one clock (s03 472, s04 608, s05 888, out 1046), not lawful.

## How to use it

- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.
- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.
- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.

## The list (53 names: 13 beds, 34 shots, 6 marks)

| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |
|---|---|---|---|---|---|
| roll | bed | 1.2 to 5.6, wherever he rolls on the board | carried: roll, rail, door (and the cup from launch); his speed | grains of kept ramp-roll, tube-run, carpet-roll; level and colour follow his speed | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| roll-tube | bed | 4.2 (the coil), 5.6 (the tube ride) | carried: in a tube; his speed (coilIn to coilOut; tubeIn to out: in 5.6 the tube is today's own outlet pipe, ridden inside, T27) | kept tube-run, following his speed | TO MAKE |
| roll-wire | bed | 4.1, 4.2, 5.1 | carried: on the wire; his speed (wireOn, wireOn2) | kept ramp-roll, thinned, following his speed | TO MAKE, WEAK |
| air-rush | bed | every fall and flight | carried: air; his speed. On span 2 that is the 7 frames from edge2 (447) to streetLand (452) and round them | code noise, following his speed | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| rail-screech | bed | none now | ONLY on frames where he touches a rail, as the pinball builder tells them, none made up (rulings 4, L). On span 2 he touches no rail and chuteRail.1 is gone (STATED by the pinball builder), so it is laid NOWHERE; the name stays for a later span | kept tube-run, the band from 2,500 to 7,000 Hz, level steady, no rising pitch | MADE, laid nowhere, WEAK |
| fire-roar | bed | 3.1 to 5.6 | from houseKick to out; follows his speed (and the rate in 3.3); its stages are the marks roar-* below; in the flight it falls and rises by his speed alone (T22); it does not thin before hqStrike | kept fire and air sounds in grains, following his speed | MADE in rehearsal, WEAK |
| coal-crackle | bed | 4.4 | from steelHit.3 to click3 | kept sizzle in grains | TO MAKE, WEAK |
| room | bed | the whole scene | s01 to out, dropping out nowhere (mend 6 of 2:07 AM, T22); -60.0 dBFS | code noise in the smoothed colour of the kept room-tone (the kept file itself is not used) | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78); marked for the first ear |
| wind | bed | 5.2 (the flight) | from shot5.2 to hqStrike | code noise, no whistle | TO MAKE, WEAK |
| spring-ratchet | bed | 1.1 | cupCatch + 2.5 frames to launch, quickening; its start is moved so that every tick is over 6 frames clear of ringStreet | ticks of kept crank-turn | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| spring-wind | bed | 3.1, 4.5 | houseSlam to houseKick; doorLit to click3 | ticks of kept crank-turn and dial-wind, tightening | MADE in rehearsal |
| door-whirl | bed | 1.3 | doorStrike to doorThrow, starting on the strike's own frame; five knocks in the whirl at one height (two a turn, the sixth is the throw); it falls away after the throw | code noise, kept drop-target and keys-shuffle | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| payout | bed | 5.5 | windowFirst, falling away from tubeIn | kept reels-spin, coins, the cup kickers | TO MAKE |
| cup-drop | shot | 1.1 | cupCatch | kept ball-drop | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| relay-clunk | shot | 1.1 (four banks), 2.5, 5.1, 5.2 | lampPlate, lampStreet, lampOffice, lampCorporate; edge2 (447: "another floor down"); burstOffice, burstCorporate. NOT at edge1 (T13). NOT at burstStreet (rulings 3, point 7: the smash covers it) | kept pin-kick, low, with kept reel-stop | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| spring-bang | shot | 1.2 | launch; one blow | kept plunger and pin-kick | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| sling-crack | shot | 1.2, 2.1 and 2.3 (eight), 2.5, 3.2, 4.2 (two), 4.3 | sling1 (6 dB under the door-strike); slingOffice.1 to slingOffice.8 (331 to 434; the entry's id, office.sling.left or .right, picks sling.1 or sling.2); slingCrack (458, the right Street slingshot, id street.sling.right; it stands over the lay round it and under the thunderclap); slingHazard; bank.1, bank.2; kickBack | kept sling.1 and sling.2 by turns | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| door-strike | shot | 1.3 | doorStrike | kept doors-slam, pin-kick, slab-drop, session-expired | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| door-throw | shot | 1.3 | doorThrow; the peak of the door | kept drop-target and pin-kick | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| dead-knock | shot | 1.3, 2.4 | tipTouch (1.3): the only sound on that event; 8 ms, dry; at least 2 dB under the launch. try2Pass (445, id office.flipper.left) in the second fall: the knock, with the ring's tick on the same frame behind ringBefore. NOT at the throw (T13), NOT in 3.3 (R7), NOT in 5.4 | kept flipper.1 without its crack | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| cup-kicker | shot | 2.1, 2.3 | cupHit.1 (286, the landing, officeLand) to cupHit.26 (431; gapBatted is that blow); the entry's id (office.bumper.2 or .3) picks the kicker. In the rattle from stormStart (393) to 431 the blows come about 2 frames apart: a kicker sounds only on a blow 4 frames or more after the last one that sounded, because nearer ones would run into one buzz. cupHit.27 (439) is tripleKick's own frame and takes the thunderclap, no kicker of its own | kept stamp (thump) with kept pin-bumper, pin-kick or scoop-kick (clack) | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| ricochet-knock | shot | 2.1 | ricochet.1 to ricochet.6 (289, 294, 308, 313, 320, 326): the entry's id picks the sound, office.top (the top wall) the dull knock, office.coffee.standup (the standup target) the target's knock; each 2 dB under an early kicker | kept drop-target.2 under 3,000 Hz, 70 ms (the wall); kept pin-target, cut to 90 ms (the standup target) | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| coin | shot | 2.1 | the take names no pop of coins. The cups blow only five times before stormStart, so I lay one on each cup blow from cupHit.2 to cupHit.5 (301, 317, 374, 384) and say so in the sheet | kept pin-coins | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| thunder-crack | shot | 2.3 | cup blows from stormStart (393) to tripleAir (434), no two nearer than 10 frames; the storm's loudest three frames stay under the door-throw | kept arena-split, bolt-hit, slab-slam layered | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list, WEAK |
| thunderclap | shot | 2.4 | tripleKick (439); about -13 dBFS by three-frame level (the ladder). try2Pass comes 6 frames after it: the clap stands full for its three frames and is gone one frame before the knock ("then everything cuts off but his roll"); SAID OPENLY, a clap that short is my choice and its rung does not move | kept arena-split, bolt-hit, slab-slam, big-fire, doors-slam, slab-drop layered; cut to 5 frames on this take | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list, WEAK |
| street-landing | shot | 2.5 | streetLand (452, id street.floor): he lands on the Street after the fall over edge2 | kept ball-drop, its first 0.11 s | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| electric-tick | shot | 1.1, 2.4 | ringStreet in 1.1; in 2.4 try2Pass's own frame (445; T32). Both behind the switch ringBefore: with it off they are not laid (a twin file without them goes with every lay). NONE in shot 1.3 (rulings 4, O), none at doorThrow | the first 20 ms of kept flasher | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| firehouse-slam | shot | 3.1 | houseSlam (472, the border s03, id street.firehouse): a blow, the door shuts ON him (T33); it is sequence 3's first sound | kept doors-slam | MADE in rehearsal; its event is lawful (head b5234ebc) |
| firehouse-bell | shot | 3.1 | houseSlam + 1 and + 7 frames; struck twice, the only bell of the scene | kept pin-bell, twice | MADE in rehearsal |
| house-thump | shot | 3.1 | houseThump.1, houseThump.2 | kept stamp and slab-drop, low | MADE in rehearsal |
| firehouse-bang | shot | 3.1 | houseKick; about -11 dBFS by three-frame level; the loudest of the three blows that follow within about 10 frames (houseKick, slingHazard, loansBlow), which get a small ladder of their own | kept slab-slam, doors-slam, pin-kick layered | MADE in rehearsal |
| fire-whoomph | shot | 3.1, 4.3 | houseKick; signHit | kept big-fire, low, with code noise | MADE in rehearsal, WEAK |
| loans-blow | shot | 3.2 | loansBlow; duller | kept slab-drop and stamp, low | MADE in rehearsal |
| click | shot | 3.3, 4.4, 4.5 | click1; click2; click3. 24 thousandths of a second; every other sound drops under it for those frames; outside the ladder | the free trial click | MADE, confirmed by measure on the test lay |
| flipper-crack | shot | 3.3, 4.5 | click1 + 30 ms; click3 + 30 ms | kept flipper.1 whole | MADE in rehearsal |
| flipper-rise | shot | 4.4 | click2 | kept flipper.2, low and soft | TO MAKE |
| fire-jet | shot | 4.5 | click3, with the flipper-crack | kept big-fire and code noise | TO MAKE, WEAK |
| sign-blow | shot | 4.3 | signHit | kept pin-target and slab-drop | TO MAKE |
| doors-bang | shot | 4.3 | houseDoors; once | kept doors-slam and healthbar-drop | TO MAKE |
| steel-on-glass | shot | 4.3 | steelHit.1, steelHit.2, steelHit.3; one rhythm, the third the heaviest, nothing after it | kept healthbar-drop, ball-drop and pin-target layered | TO MAKE, WEAK |
| plunk | shot | 4.4 | steelDrain.1, steelDrain.2, steelDrain.3 | kept firehouse-take | TO MAKE |
| glass-break | shot | 5.1 | coilSmash | layered from kept sounds; made last | TO MAKE, WEAK |
| comet-blow | shot | 5.4 | hqStrike; the blow of the scene, one blow, the loudest thing in the scene | kept slab-slam, doors-slam, big-fire, slab-drop layered | TO MAKE |
| door-rattle-torn | shot | 5.4 | hqStrike to doorTorn; no knock and no lock | the door-whirl, torn off at door.torn | MADE in rehearsal |
| steel-and-glass | shot | 5.4 | doorTorn, hqDoorsIn | layered from kept sounds; made last | TO MAKE, WEAK |
| fire-hiss | shot | 5.6 | shot5.6: the fire going out; it ends before out | kept sizzle | TO MAKE |
| glass-rattle | shot | 5.6 | shot5.6: the pipe's glass as he enters it | kept glass sounds, cut short; made with the three breakings, last | TO MAKE, WEAK |
| gap-of-air | mark | 2.4, 5.4 | tripleAir (434) to tripleKick (439): five frames on the take, the floor of room under it. The take's carried says he rolls through them at full speed, so his roll goes on and only the machine's sounds stop. slingOffice.8 falls on tripleAir's own frame and sounds on it. NOT before the last blow: hqAir is struck (rulings 3, point 6) | NO SOUND: every sound but his own (roll, air-rush, fire-roar) is cut for these frames | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| machine-cut | mark | 2.4, 4.4 | after tripleKick; lampsOut | NO SOUND: every sound of the machine is cut; his roll stays (in 4.4 also coal-crackle and room) | MADE; its events are lawful on span 2 (head b5234ebc); the lay of sequence 2 on it follows this list |
| roar-duck | mark | 4.3 | steelHit.3 | the fire-roar falls to the coal-crackle | TO MAKE |
| roar-breath | mark | 4.5 | click2 to click3 | the fire-roar swells | TO MAKE |
| roar-full | mark | 4.5, 5.1 | click3; s05 (fiercer) | the fire-roar at its full level | TO MAKE |
| hand-over | mark | 5.6 | out: my last lay ends here and hands over into today's own sound (from played 5334), measured at the join | NO SOUND of mine after out: no laps' roll, no flop, no cooling ticks over today's frames (rulings 3, point 14 b) | TO MAKE |

## Names of span 2 that carry no sound of their own

- wireHop (469): a cue (id highway): the spark and the small hop on the wire. NO SOUND of mine: a twang is forbidden; if a sound is wanted there it is a dry spark tick and the director says so.
- houseMouth (471): a cue.
- gapTry (425): a cue.
- smokeFirst (379): a cue.
- cupsFast (369): a cue; slingOffice.5 on the same frame sounds.
- stormStart (393): a mark: thunder-cracks begin.
- edge2 (447): carries the relay-clunk.
- shot2.1, shot2.4, shot2.5, shot3.1: names of views, no sound.

## Struck (unchanged since list 4)

- lock-click: struck by rulings 2, T13: the lock's click is dropped from the end of sequence 1 and stood nowhere else.
- true-silence: struck by T22 (a): no cut to silence in the flight; the roar falls and rises by his speed alone.
- roar-return: struck with it: there is no silence to return from.
- wire-twang: struck by the director (lens notes 2, point 14): a twang is a tone.
- slow-bend and fire-low: no sound of their own: roll and fire-roar bend on the take's rate (R8), in level and colour, frame by frame, with no gliding pitch; the cue file needs no row.
- a stapler, a hum under the blackout, a knock or a lock at the last blow, any bell but the firehouse's: struck by the director's rulings.
- the kept room-tone as a file: my own choice, said to the director: it carries seven narrow lines (MEASURED); the floor of room is code noise in its smoothed colour instead.
- reel-tick: struck by T23 (the table has dot displays and no score reels): my pick of the two the director gave is to LEAVE IT OUT; v3.1's Heard line of shot 2.1 names kickers, coins and thunder only.
- launch-clack: struck by rulings 3, point 10: no launch clacks.
- bowl-roll: struck by rulings 3, point 14 b: from today's played 5334 the sound is today's own.
- flop: struck with it.
- cooling-ticks: struck with it.

## Rules that hold for every lay

- His roll never breaks off while he rolls (Test A: no 0.3 s under -40 dBFS; Test B: his own sound may not fall by more than 4 dB within 6 frames unless his speed falls; on the whole lay it is read outside the 15 frames after a big blow).
- The click: every other sound drops under it for its frames.
- THE LADDER OF THE BIG BLOWS (the director, 2:14 and 2:19 AM MT), by THREE-FRAME LEVEL in dBFS: the launch (spring-bang) -19.7, the door-strike -16.9, the door-throw -14.9 (these three MEASURED on lay 5 and by planner A); then the thunderclap about -13, the firehouse-bang about -11, the comet-blow about -9 and the loudest thing in the scene; the sign-blow, the third steel-on-glass and the coil's smash (glass-break) lie between the bang and the comet-blow and none of them over it. The steps are made by length and low body; the master gain is not brought down; peaks are held under -1 dBFS in code. The clicks and the dead-knock stand outside it. Whether steps of 2 dB are heard as bigger is UNKNOWN until heard.
- The floor of room (-60.0 dBFS) lies under everything and drops out nowhere.
- WEAK means: by my own reading of what it is made of, it may not read as the named thing. Glass, thunder, fire and wind are the weak ones; the three breakings are made last.
