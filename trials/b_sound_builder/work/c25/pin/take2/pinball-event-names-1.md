# The pinball take: the one list of event names, list 1

From the pinball builder (/root/b_pinball_builder), clock read 09:07Z (2:07 AM MT) Dec 4, under ruling R4. It goes with pinball-choreography-1204-v2.md (md5 11d22ceb), lens notes 1 and 2, notes 2 and rulings 1 and 2. Frames of sequence 1 are MEASURED from the take (branch wip/b_pinball_builder-pinball; the head is in the mail this came with). Every other frame is the choreography's TARGET and will move: the take is the clock. A target with a wave after it (855~) is my own stand-in where the choreography gives none. In `take.json` the targets past sequence 1 stand 192 frames earlier than written here, because he lands in the Office at 288 and not at 480; `state` in that file says which sequences are measured. Read a frame only by name; type none.

## The style

- An event is one word in camelCase: `doorStrike`. A member of a list ends in a dot and its number from 1: `cupHit.1`, `steelHit.3`. The thing that did it is not in the name; it is in the event's `id` (the layout's own id, as `office.bumper.2`).
- A cut is `shotS.K`: the first frame of the view of shot S.K. Where the lens notes struck a cut there is no such name.
- A border is `s01` to `s05` and `out`, the names the wiring helper's clock reads (`out` is the first frame after the scene: the cut to the white page, from which the old page plays its own frames, R3). Each border falls on an event and is that event's frame.
- Kinds: `blow` (something strikes him or he strikes it: a seen cause for the law of the ball), `cue` (a crossing, a lamp on the clock, a state of the clock), `cut`, `border`.
- The take holds what the ball, the table's moving parts and the clock do. Rings, flashes, smoke, poses and sounds are yours: write them as a name plus a named number of your own.
- The sound helper's names (lower case with hyphens) are a different list and stay his; a cue file gives his name and one of these events.

## How to read it

A frame by name: the wiring helper's `at(name)` from `src/scenes/pinball/clock.ts` (it reads `frames` in `take.json`). The ball and the parts: `src/scenes/pinball/kit/path.ts`: `frameOf(name)` gives n and throws on a name that is not there; `namesLike('cupHit')` gives a list in order, each with `n`, `t` (true seconds), `kind`, `id`; `ballAt(n)` gives x, y, z, vx, vy, vz, speed (balls a second), `st` (where he is), `fire`, `rate`; `rateAt(n)` and `timeAt(n)` are the slowed clock of shot 3.3 (R8); `trackAt(name, n)` gives a moving part: `door` (radians), `flipper.0` to `flipper.5` (degrees; the layout's `table.flippers[i]`, 0 is the left Corporate flipper), `plunger` (0 to 1), and, when their spans stand, `steel.1` to `steel.3` (places), `houseDoors`, `hqDoor`. No memory: any n in any order.

## Sequence 1 (MEASURED frames)

| name | kind | n | what |
|---|---|---|---|
| s01 | border | 0 | the scene's first frame |
| cupCatch | blow | 14 | he drops into the plunger's cup |
| lampPlate, lampStreet, lampOffice, lampCorporate | cue | 30, 60, 90, 120 | the four lightings on the half seconds |
| launch | blow | 150 | the plunger fires |
| shot1.2 | cut | 150 | |
| laneOffice, laneCorporate | cue | 172, 191 | he passes onto the Office board, onto the Corporate board, in the lane |
| arc | cue | 207 | he enters the top arc |
| laneOut | cue | 231 | he leaves the lane's mouth |
| sling1 | blow | 239 | the left Corporate slingshot |
| shot1.3 | cut | 240 | one frame after the slingshot's blow; used only if pin_lens cuts into the door (rulings 2, T4) |
| doorStrike | blow | 243 | he strikes a wing of the revolving door |
| doorTurn1, doorTurn2, doorTurn3 | cue | 255, 265, 273 | the end of each whole turn |
| doorThrow | blow | 276 | the door throws him out |
| tipTouch | blow | 283 | he clips the tip of the dead left Corporate flipper (was try1Land; rulings 2, T2 and T8) |
| edge1 | cue | 285 | over the Corporate board's edge |
| officeLand | cue | 288 | he lands in the Office; the same frame as cupHit.1 |
| shot2.1 | cut | 288 | on his landing (rulings 2, T4) |
| s02 | border | 288 | |

No slingshot kicks him after the door and shot 1.4 is struck as a shot (rulings 2, T2): there is no `shot1.4`.

## Sequence 2 (targets)

| name | kind | target n | what | asked for as |
|---|---|---|---|---|
| cupHit.1 to cupHit.N | blow | 480 on | each cup's blow, in order; `id` is the cup | cup-hits |
| cupsFast | cue | 540 | the first blow of the fastest passing | cups-fast |
| smokeFirst | cue | 555~ | the blow at which he first smokes | first-smoke |
| stormStart | cue | 570 | the storm's first blow; no cut (lens notes 1) | storm-start |
| gapTry | cue | 600~ | he heads for the gap between two cups | gap-try |
| gapBatted | blow | 606~ | the cup that bats him back; also a cupHit | gap-batted |
| shot2.4 | cut | 645 | | cut-demoted |
| tripleAir | cue | 654~ | he hangs between the three cups | triple-air |
| tripleKick | blow | 660 | all three cups fire | triple-kick |
| try2Pass | cue | 675~ | his glass is past the dead right Office flipper's tip | office-flipper-pass |
| edge2 | cue | 690 | over the Office board's edge | office-edge |
| shot2.5 | cut | 690 | | |
| chuteRail.1 to chuteRail.N | blow | 705~ on | each turn the chute's rails give him | chute-rails |
| shot3.1 | cut | 742 | about 8 frames before the slam | cut-firehouse |
| houseMouth | cue | 746~ | he enters the firehouse's mouth | firehouse-mouth |
| houseSlam | blow | 750 | the firehouse's door slams | firehouse-slam |
| s03 | border | 750 | |

Not in the take: ring2-on and ring2-off (yours: tripleKick and try2Pass plus your numbers).

## Sequence 3 (targets)

| name | kind | target n | what | asked for as |
|---|---|---|---|---|
| houseThump.1, houseThump.2 | cue | 760, 770 | the two thumps (R6) | firehouse-thump-1, -2 |
| houseKick | blow | 780 | the firehouse kicks him out | firehouse-kick |
| shot3.2 | cut | 787 | 6 to 8 frames after the kick (lens notes 2) | |
| slingHazard | blow | 810 | the hazard slingshot | sling-hazard |
| loansBlow | blow | 870~ | he strikes Student Loans | loans-blow |
| shot3.3 | cut | 870 | on that blow | |
| slowBegin | cue | 918 | the clock begins to slow | slow-begin |
| slowFull | cue | 936~ | the clock is at its slowest | slow-full |
| try3Land | blow | 942 | he lands on the dead right Street flipper | flipper-land-3 |
| slowEnd | cue | 989 | the clock runs true again | |
| click1 | blow | 990 | the flipper snaps | click-1 |
| shot4.1 | cut | 1005 | | border-3-4 |
| s04 | border | 1005 | |

## Sequence 4 (targets)

| name | kind | target n | what | asked for as |
|---|---|---|---|---|
| wireOn | cue | 1020~ | he is on the wire ramp | wire.on |
| coilIn | cue | 1065 | into the glass coil | coil.in |
| shot4.2 | cut | 1065 | if pin_lens keeps a cut there | |
| coilOut | cue | 1105 | out of the coil's foot | coil.out |
| shot4.3 | cut | 1105 | as he leaves the coil's foot (lens notes 1) | |
| bank.1, bank.2 | blow | 1118, 1129 | the left, then the right Street slingshot | bank.1, bank.2 |
| signHit | blow | 1140 | he strikes the sign | sign.hit |
| kickBack | blow | 1170 | the right slingshot sends him back up | kick.back |
| houseDoors | cue | 1170 | the firehouse's doors bang open, once | |
| steelOut.1 to steelOut.3 | cue | 1172~, 1184~, 1196~ | each steel ball leaves the firehouse | steel.N.out |
| steelHit.1 to steelHit.3 | blow | 1200, 1215, 1230 | glance, glance, stop | steel.N.hit |
| shot4.4 | cut | 1223 | 6 to 8 frames before steelHit.3 (lens notes 2) | |
| lampsOut | cue | 1242 | 12 frames after steelHit.3 (R9) | lamps.out |
| heRolls | cue | 1250~ | he starts down the slope | he.rolls |
| steelDrain.1 to steelDrain.3 | cue | 1260, 1275, 1290 | each steel ball drops into the drain | steel.N.drain |
| flipperOn | cue | 1300~ | he is on the right Street flipper | flipper.on |
| click2 | blow | 1320 | the flipper rises and takes him | click.2 |
| catchHeld | cue | 1328 | he lies still in its crook | catch.held |
| shot4.5 | cut | 1329 | | cut.shoulder |
| doorLit | cue | 1350 | HQ's door lights | door.lit |
| click3 | blow | 1380 | the flipper throws him | click.3 |
| wireOn2 | cue | 1395 | he is on the wire the second time | |
| s05 | border | 1395 | no cut (lens notes 1) | border.4to5 |

## Sequence 5 (targets)

| name | kind | target n | what | asked for as |
|---|---|---|---|---|
| coilSmash | blow | 1455 | through the coil's glass lip | coil.smash |
| burstStreet | cue | 1455 | the Street's lamps burst on | |
| shot5.2 | cut | 1465 | 10 frames past the smash | cut.5.2 |
| burstOffice | cue | 1485 | | lamps.office |
| shot5.3 | cut | 1500 | | cut.5.3 |
| arcTop | cue | 1515~ | the top of his flight | arc.top |
| burstCorporate | cue | 1530 | | lamps.corporate |
| shot5.4 | cut | 1545 | | cut.5.4 |
| hqAir | cue | 1554~ | the last frames of air before the door | door.air |
| hqStrike | blow | 1560 | he strikes the revolving door | door.blow |
| doorTorn | blow | 1564 | the door leaves its post | door.torn |
| hqDoorsIn | cue | 1569 | HQ's own doors are blown inward | hq.doors.in |
| shot5.5 | cut | 1575 | | |
| windowFirst | cue | 1590 | | window.first |
| windowsRoof | cue | 1650~ | the lighting reaches the roof | windows.roof |
| tubeIn | cue | 1655~ | he enters the glass tube | tube.in |
| shot5.6 | cut | 1665 | | cut.5.6 |
| out | border | 1695~ | the cut to the white page; the scene ends here and the old page plays its own frames (R3; the wiring helper, 2:01 AM) | cut.5.6page, scene.end |

Not in the take: the outlet, the bowl's laps and his rest lie after `out`, in the old page's own frames; they are read from today's path as frames after `out` (I measure them and send them with span 5).

`click3` is in sequence 4 only.
