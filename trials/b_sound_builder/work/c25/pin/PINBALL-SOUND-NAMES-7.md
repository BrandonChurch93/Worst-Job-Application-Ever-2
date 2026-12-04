# The pinball scene: the one list of sound names, list 7

Kept by the sound helper (/root/b_sound_builder) under the pinball director's ruling R5. December 4, 2026, clock read 10:54Z. Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard any of these sounds, and I cannot hear. "MADE" means the sound exists in code and was measured in a lay; how it sounds is UNKNOWN. Every sound is made free from the kept sounds or by code; no paid call. No sound file goes into git.

## What changed against list 6

- NO NEW NAME and none struck: 54 names as before. The names hang on more events.
- THE CLOCK (STATED by wiring, 3:47 AM MT): s01 0, s02 286, s03 472, s04 627, s05 886, out 1079. Spans 1 to 3 are lawful on the take of head 0cc15d5d and sequences 1 to 3 are laid ON THE TAKE; spans 4 and 5 are stand-ins and sequences 4 and 5 are laid on their targets with speeds partly made up.
- THE FIREHOUSE (T41 d, T51): firehouse-slam on houseSlam is the leaf landing on him, and it lies again on houseKick, where the door slams shut behind him; house-thump on houseThump.1, houseThump.2 and houseOut (new event, the hardest); firehouse-bang, the door's slam and loans-blow are one stroke on houseKick.
- T40'S WAY: sling-crack on slingHazard; ricochet-knock on wallTop; street-landing on try3Land; the slowing from wallTop; his own sound lifted while the film is slowed.
- T46: plunk three times, 8 frames apart, on steelDrain.1 to .3, while he lies against the dead flipper; roar-breath rises from shot4.5.
- T47 AND T52: payout climbs on window.1 to window.6 and its top is the roof's burst on windowsRoof; coins under him to pipeIn; street-landing on winLand; ricochet-knock on pipeIn (the cap), called NO BLOW SEEN YET; drainIn carries no sound.

## How to use it

- A cue file gives a NAME from this list and an EVENT of the take. The frame is read from the take by the event's name. I lay the sound from that.
- Three kinds. A SHOT is one sound on one event's frame. A BED runs from an event to an event and follows the take frame by frame. A MARK makes no sound: it is a place where sounds are cut or changed.
- From the take I read, for every frame: his speed (balls a second, 36 is 10 of 10), carried (where he is), rate, and every event by name, with its kind and the layout's id.

## The list (54 names: 13 beds, 35 shots, 6 marks)

| Name | Kind | Shots | Hangs on (the take's events) | Made of | State |
|---|---|---|---|---|---|
| roll | bed | 1.2 to 5.6, wherever he rolls on the board | carried: roll, rail, door (and the cup from launch); his speed | grains of kept ramp-roll, tube-run, carpet-roll; level and colour follow his speed | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| roll-tube | bed | 4.2 (the coil), 5.6 (the tube ride) | carried: in a tube; his speed (coilIn to coilOut; tubeIn to out: in 5.6 the tube is today's own outlet pipe, ridden inside, T27) | kept tube-run, following his speed | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| roll-wire | bed | 4.1, 4.2, 5.1 | carried: on the wire; his speed (wireOn, wireOn2) | kept ramp-roll, thinned, following his speed | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful), WEAK |
| air-rush | bed | every fall and flight | carried: air; his speed. On span 2 that is the 7 frames from edge2 (447) to streetLand (452) and round them; in sequence 5 from coilSmash to carpetLand and (T47) from windowsRoof to winLand | code noise, following his speed | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| rail-screech | bed | none now | ONLY on frames where he touches a rail, as the pinball builder tells them, none made up (rulings 4, L). On span 2 he touches no rail and chuteRail.1 is gone (STATED by the pinball builder), so it is laid NOWHERE; the name stays for a later span | kept tube-run, the band from 2,500 to 7,000 Hz, level steady, no rising pitch | MADE, laid nowhere, WEAK |
| fire-roar | bed | 3.1 to 5.6 | from houseKick to out; follows his speed and the film's rate; while the film is slowed (wallTop to click1) his own sound is lifted frame by frame so that it does not read under -37 dBFS (the director's word of 3:34 AM MT); his fire does not go out at the torn door; it begins to die 3 frames inside the pipe | kept fire and air sounds in grains, following his speed | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d), WEAK |
| coal-crackle | bed | 4.4 | from steelHit.3 to click3 | kept sizzle in grains | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful), WEAK |
| room | bed | the whole scene | s01 to out, dropping out nowhere (mend 6 of 2:07 AM, T22); -60.0 dBFS | code noise in the smoothed colour of the kept room-tone (the kept file itself is not used) | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78); marked for the first ear |
| wind | bed | 5.2 (the flight) | from shot5.2 to hqStrike | code noise, no whistle | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful), WEAK |
| spring-ratchet | bed | 1.1 | cupCatch + 2.5 frames to launch, quickening; its start is moved so that every tick is over 6 frames clear of ringStreet | ticks of kept crank-turn | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| spring-wind | bed | 3.1, 4.5 | houseSlam to houseKick; doorLit to click3 | ticks of kept crank-turn and dial-wind, tightening | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| door-whirl | bed | 1.3 | doorStrike to doorThrow, starting on the strike's own frame; five knocks in the whirl at one height (two a turn, the sixth is the throw); it falls away after the throw | code noise, kept drop-target and keys-shuffle | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| payout | bed | 5.5, 5.6 | windowFirst to pipeIn (T47): a kicker and coins on the first frame of each floor (window.1 to window.5, six frames apart), each floor louder than the one before from the second on (the first holds the tail of HQ's blow); on windowsRoof (window.6) the roof's burst, three kickers and coins at once, -12.0 by three frames, the top of the pay-out; from there coins only, a bed under him through the flight and the roll to pipeIn, into the mouth with him | kept reels-spin, coins, the cup kickers | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful) |
| cup-drop | shot | 1.1 | cupCatch | kept ball-drop | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| relay-clunk | shot | 1.1 (four banks), 2.5, 5.1, 5.2 | lampPlate, lampStreet, lampOffice, lampCorporate; edge2 (447: "another floor down"); burstOffice, burstCorporate. NOT at edge1 (T13). NOT at burstStreet (rulings 3, point 7: the smash covers it) | kept pin-kick, low, with kept reel-stop | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| spring-bang | shot | 1.2 | launch; one blow | kept plunger and pin-kick | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| sling-crack | shot | 1.2, 2.1 and 2.3 (eight), 2.5, 3.2, 4.2 (two), 4.3 | sling1 (6 dB under the door-strike); slingOffice.1 to slingOffice.8 (331 to 434; the entry's id, office.sling.left or .right, picks sling.1 or sling.2; held at one level, median -21.7 dBFS); slingCrack (458, the right Street slingshot); slingHazard (T40: the right Street slingshot kicks him straight up the page, about 13.5 frames after the kick); bank.1, bank.2; kickBack; slingHazard (516, T40: the right Street slingshot kicks him up the page), -16.0 dBFS by three frames | kept sling.1 and sling.2 by turns | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| door-strike | shot | 1.3 | doorStrike | kept doors-slam, pin-kick, slab-drop, session-expired | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| door-throw | shot | 1.3 | doorThrow; the peak of the door | kept drop-target and pin-kick | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| dead-knock | shot | 1.3, 2.4 | tipTouch (1.3): the only sound on that event; 8 ms, dry; at least 2 dB under the launch. try2Pass (445, id office.flipper.left) in the second fall: the knock, with the ring's tick on the same frame behind ringBefore. NOT at the throw (T13), NOT in 3.3 (R7), NOT in 5.4 | kept flipper.1 without its crack | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| cup-kicker | shot | 2.1, 2.3 | cupHit.1 (286, the landing, officeLand) to cupHit.26 (431; gapBatted is that blow); the entry's id (office.bumper.2 or .3) picks the kicker. In the rattle from stormStart (393) to 431 the blows come about 2 frames apart: a kicker sounds only on a blow 4 frames or more after the last one that sounded, because nearer ones would run into one buzz. cupHit.27 (439) is tripleKick's own frame and takes the thunderclap, no kicker of its own | kept stamp (thump) with kept pin-bumper, pin-kick or scoop-kick (clack) | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| ricochet-knock | shot | 2.1, 3.2, 5.6 | ricochet.1 to ricochet.6 (289, 294, 308, 313, 320, 326): the entry's id picks the sound, office.top (the top wall) the dull knock, office.coffee.standup (the standup target) the target's knock; each 2 dB under an early kicker. T40: the Street's top wall after the right slingshot (the dull knock); the slowing begins on that blow; wallTop (525, T40: the Street's top wall, the dull knock, -17.5 by three frames; the slowing of the film begins on it); pipeIn (T52: a knock on the pipe's cap, the same dull knock, -15.0 by three frames; called NO BLOW SEEN YET until pin_s05 names the frame on which he is seen striking the cap on two frames running) | kept drop-target.2 under 3,000 Hz, 70 ms (the wall); kept pin-target, cut to 90 ms (the standup target) | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| coin | shot | 2.1 | the take names no pop of coins. The cups blow only five times before stormStart, so I lay one on each cup blow from cupHit.2 to cupHit.5 (301, 317, 374, 384) and say so in the sheet | kept pin-coins | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| thunder-crack | shot | 2.3 | cup blows from stormStart (393) to tripleAir (434), no two nearer than 10 frames; the storm's loudest three frames stay under the door-throw | kept arena-split, bolt-hit, slab-slam layered | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d), WEAK |
| thunderclap | shot | 2.4 | tripleKick (439); about -13 dBFS by three-frame level (the ladder). try2Pass comes 6 frames after it: the clap stands full for its three frames and is gone one frame before the knock ("then everything cuts off but his roll"); SAID OPENLY, a clap that short is my choice and its rung does not move | kept arena-split, bolt-hit, slab-slam, big-fire, doors-slam, slab-drop layered; cut to 5 frames on this take | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d), WEAK |
| street-landing | shot | 2.5, 3.3, 5.3, 5.5 | streetLand (452): a blow of weight, -18.5 dBFS by three frames; try3Land (574, T40: he lands on the right Street flipper, which sags), -19.5; carpetLand (5.3, a stand-in name); winLand (T47: he comes down on the Street's road after the roof throws him out), -15.0, my choice, taken by the director until an ear says otherwise | kept ball-drop, its first 0.11 s, with the low thump of the kept stamp (under 260 Hz, 0.09 s) | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| electric-tick | shot | 1.1, 2.4 | ringStreet in 1.1; in 2.4 try2Pass's own frame (445; T32). Both behind the switch ringBefore: with it off they are not laid (a twin file without them goes with every lay). NONE in shot 1.3 (rulings 4, O), none at doorThrow | the first 20 ms of kept flasher | MADE, laid on the take in sequence 1 (lay 5, head 763dbe78) |
| spark-tick | shot | 2.5 | wireHop (469): the spark there is seen (T33; the director's YES of 3:11 AM MT). Small: 2 dB under the ring's tick. NOT behind ringBefore, it lies in both files. No twang | the first 20 ms of kept flasher | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| firehouse-slam | shot | 3.1, 3.2 | houseSlam (472, the border s03): the leaf lands on him (T41 d), the bell twice with it; and houseKick (502): the door slams shut behind him on the kick's frame, the same sound at the same gain, one stroke with the kick and Student Loans (T41 d, T51) | kept doors-slam | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| firehouse-bell | shot | 3.1 | houseSlam + 1 and + 7 frames; struck twice, the only bell of the scene | kept pin-bell, twice | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| house-thump | shot | 3.1 | houseThump.1 (482), houseThump.2 (492), houseOut (501): the leaf hammers down on him, each harder; the third, on houseOut, is the hardest (its gain 3 dB over the second: stands by the director's word of 3:53 AM MT) and is the front edge of the one stroke on houseKick. The dip lies on the three frames before houseOut | kept stamp and slab-drop, low | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| firehouse-bang | shot | 3.1 | houseKick (502): the kick, the door's slam and Student Loans are ONE stroke at the kick's level (T51); about -11 dBFS by three frames, held on the louder of the readings from houseOut and from houseKick. Then slingHazard (516), wallTop (525), try3Land (574), each a step under the one before | kept slab-slam, doors-slam, pin-kick layered | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| fire-whoomph | shot | 3.1, 4.3 | houseKick; signHit | kept big-fire, low, with code noise | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d), WEAK |
| loans-blow | shot | 3.2 | loansBlow (502, houseKick's own frame): 4 dB under the bang by gain, inside the one stroke | kept slab-drop and stamp, low | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| click | shot | 3.3, 4.4, 4.5 | click1; click2; click3. 24 thousandths of a second; every other sound drops under it for those frames; outside the ladder. AIM (the director's word of 3:21 AM MT, not a pass): each click stands 6 dB over the 24 ms before it, or 6 dB under the loudest 10 ms of the 100 ms after it, the higher; whether it is heard apart is for the first ear | the free trial click | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| flipper-crack | shot | 3.3, 4.5 | click1 + 30 ms; click3 + 30 ms; laid 4 dB lower from lay 2 on, so that it does not swallow the click | kept flipper.1 whole | MADE, laid on the take in sequence 3 (lay 4, head 0cc15d5d) |
| flipper-rise | shot | 4.4 | click2 | kept flipper.2, low and soft | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| fire-jet | shot | 4.5 | click3, with the flipper-crack | kept big-fire and code noise | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful), WEAK |
| sign-blow | shot | 4.3 | signHit | kept pin-target and slab-drop | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| doors-bang | shot | 4.3 | houseDoors; once | kept doors-slam and healthbar-drop | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| steel-on-glass | shot | 4.3 | steelHit.1, steelHit.2, steelHit.3; one rhythm, the third the heaviest, nothing after it | kept healthbar-drop, ball-drop and pin-target layered | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful), WEAK |
| plunk | shot | 4.4 | steelDrain.1, steelDrain.2, steelDrain.3: THREE, one stroke each, 8 frames apart (T46), while he lies against the dead flipper | the first 60 ms of kept firehouse-take (one stroke; a longer cut holds a second stroke at 70 ms, which made six in lay 1) | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| glass-break | shot | 5.1 | coilSmash | layered from kept sounds; made last | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful), WEAK |
| comet-blow | shot | 5.4 | hqStrike; the blow of the scene, one blow, the loudest thing in the scene | kept slab-slam, doors-slam, big-fire, slab-drop layered | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful) |
| door-rattle-torn | shot | 5.4 | hqStrike to doorTorn; no knock and no lock | the door-whirl, torn off at door.torn | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful) |
| steel-and-glass | shot | 5.4 | doorTorn, hqDoorsIn | layered from kept sounds; made last | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful), WEAK |
| fire-hiss | shot | 5.6 | shot5.6: the fire going out; it ends before out | kept sizzle | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful) |
| glass-rattle | shot | 5.6 | pipeIn (shot5.6 opens there on a cut, T52): the pipe's glass as he enters it, after the knock on the cap | kept glass sounds, cut short; made with the three breakings, last | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful), WEAK |
| gap-of-air | mark | 2.4, 5.4 | tripleAir (434) to tripleKick (439): five frames on the take, the floor of room under it. The take's carried says he rolls through them at full speed, so his roll goes on and only the machine's sounds stop. slingOffice.8 falls on tripleAir's own frame and sounds on it. NOT before the last blow: hqAir is struck (rulings 3, point 6) | NO SOUND: every sound but his own (roll, air-rush, fire-roar) is cut for these frames | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| machine-cut | mark | 2.4, 4.4 | after tripleKick; lampsOut | NO SOUND: every sound of the machine is cut; his roll stays (in 4.4 also coal-crackle and room) | MADE, laid on the take in sequence 2 (lay 3, head 0cc15d5d) |
| roar-duck | mark | 4.3 | steelHit.3 | the fire-roar falls to the coal-crackle | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| roar-breath | mark | 4.5 | click2 to click3; it rises from shot4.5 (pin_s04: his fire rises from there) | the fire-roar swells | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| roar-full | mark | 4.5, 5.1 | click3; s05 (fiercer) | the fire-roar at its full level | MADE, laid on the one clock's targets in sequence 4 (lay 4, pin_s04's T46 stand-in; no take there yet, not lawful) |
| hand-over | mark | 5.6 | out: my last lay ends here and hands over into today's own sound (from played 5334), measured at the join | NO SOUND of mine after out: no laps' roll, no flop, no cooling ticks over today's frames (rulings 3, point 14 b) | MADE, laid on the one clock's targets in sequence 5 (lay 8, pin_s05's T47 stand-in; no take there yet, not lawful) |

## Names that carry no sound of their own

- houseMouth (471): a cue; no sound.
- gapTry (425): a cue.
- smokeFirst (379): a cue.
- cupsFast (369): a cue; slingOffice.5 on the same frame sounds.
- stormStart (393): a mark: thunder-cracks begin.
- edge2 (447): carries the relay-clunk.
- slowBegin, slowFull, slowEnd: the film's rate; his own sound follows it, no sound of their own.
- every shotN.N and sNN: names of views and borders, no sound.
- steelOut.1 to .3, catchHeld, hqAir, burstStreet: no sound of their own (burstStreet by rulings 3: the smash covers it).
- drainIn: no knock (the director, 3:46 AM MT: a sound with no blow seen is not laid).
- flipperOn, lampsOut, heRolls: T46: he lies against the dead flipper; lampsOut is the machine-cut; no sound of their own.
- slowBegin (with wallTop) (525): the slowing begins on the top wall; the knock is wallTop.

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
