# Pinball: which kinds of contact send a sound event today

Written 2026-12-02 07:49Z. Join cb4be3a6, film frames 4758 to 7277. Counts are rows of `pinball-contacts-cb4be3a6.csv`.

"Cue today" is the cue that `src/audio/cues.ts` of the join names for the event the page sends. Whether the mix then thins cues that fall close together is not read here.

| kind of contact | rows | cue today | page event, no cue | sim says it, page sends nothing | nobody says it | rows with the clear ball in them / with cue | rows of steel balls only / with cue | which cue |
|---|---|---|---|---|---|---|---|---|
| turn in the open: the page turns a ball, no body touched | 150 | 0 | 32 | 0 | 118 | 25 / 0 | 125 / 0 | none |
| ball on ball: steel with steel | 85 | 0 | 0 | 0 | 85 | 0 / 0 | 85 / 0 | none |
| bumper | 67 | 65 | 0 | 0 | 2 | 42 / 42 | 25 / 23 | coins + flasher x2, coins + bumper x23, bumper x1, flasher x39 |
| sling | 64 | 50 | 0 | 0 | 14 | 36 / 31 | 28 / 19 | sling x20, coins + sling x11, flasher x19 |
| wall | 51 | 0 | 0 | 0 | 51 | 11 / 0 | 40 / 0 | none |
| turn at a touch: the page throws the ball on | 28 | 0 | 28 | 0 | 0 | 17 / 0 | 11 / 0 | none |
| page event (vacuum, seal, lights and such) | 27 | 20 | 7 | 0 | 0 | 27 / 20 | 0 / 0 | ball-drop x7, scoop-kick x1, ball-seal x1, lights-down x1, power-on x1, flasher x3, flipper-save x1, ball-open x1, flatten x1, peel-up x1, button-press x1, page-turn x1 |
| building | 27 | 1 | 1 | 0 | 25 | 3 / 1 | 24 / 0 | coins + drop-target x1 |
| ball on ball: the clear ball with a steel ball | 27 | 9 | 0 | 0 | 18 | 27 / 9 | 0 / 0 | flasher x9 |
| bat: a ball on a bat | 23 | 0 | 0 | 1 | 22 | 22 / 0 | 1 / 0 | none |
| rail (guide) | 22 | 0 | 0 | 0 | 22 | 2 / 0 | 20 / 0 | none |
| post | 20 | 0 | 0 | 0 | 20 | 11 / 0 | 9 / 0 | none |
| bat: the stroke itself | 19 | 19 | 0 | 0 | 0 | 0 / 0 | 0 / 0 | flipper x19 |
| page strike: coins on the rails, bursts | 8 | 0 | 8 | 0 | 0 | 3 / 0 | 5 / 0 | none |
| gate (spinner) | 7 | 3 | 4 | 0 | 0 | 3 / 3 | 4 / 0 | coins + spinner x1, spinner x2 |
| target | 7 | 7 | 0 | 0 | 0 | 7 / 7 | 0 / 0 | coins + drop-target x3, drop-target x4 |
| rail end: a ball comes off a rail onto the floor | 5 | 0 | 0 | 5 | 0 | 5 / 0 | 0 / 0 | none |
| cup: taken in, thrown out | 5 | 3 | 0 | 2 | 0 | 5 / 3 | 0 / 0 | inbox-take x1, firehouse-take x1, scoop-kick x1 |
| ramp: the start of a ride | 4 | 4 | 0 | 0 | 0 | 4 / 4 | 0 / 0 | ramp-roll x2, spiral x2 |
| plunger | 2 | 1 | 0 | 1 | 0 | 2 / 1 | 0 / 0 | plunger x1 |
| doors | 2 | 1 | 0 | 1 | 0 | 2 / 1 | 0 / 0 | doors-slam x1 |
| fall to the next floor | 2 | 2 | 0 | 0 | 0 | 2 / 2 | 0 / 0 | tier-fall x2 |
| lift door (shut) | 2 | 0 | 0 | 0 | 2 | 0 / 0 | 2 / 0 | none |
| drain | 2 | 1 | 0 | 1 | 0 | 2 / 1 | 0 / 0 | drain x1 |
| tube: the start of the run | 1 | 1 | 0 | 0 | 0 | 1 / 1 | 0 / 0 | tube-run x1 |
| floor (carpet) | 1 | 1 | 0 | 0 | 0 | 1 / 1 | 0 / 0 | carpet-roll x1 |

## Spans (rolling, held, staying against a thing)

| kind | spans | cue of its own today |
|---|---|---|
| another ball (staying together) | 25 | 0 |
| floor | 19 | 0 |
| along wall | 13 | 0 |
| cup (held) | 7 | 0 |
| along rail (guide) | 6 | 0 |
| along bat | 5 | 0 |
| along building | 4 | 0 |
| gate (drawn in) | 3 | 0 |
| drawn to a place | 3 | 0 |
| tube (chute) | 2 | 0 |
| ramp (highway) | 2 | 0 |
| ramp (spiral) | 2 | 0 |
| along sling | 2 | 0 |
| tube (feed) | 1 | 0 |
| rail (plunger lane) | 1 | 0 |
| along post | 1 | 0 |
| drain (trough) | 1 | 0 |

No span has a running sound of its own today. Four kinds get one cue at their start (they are event rows above): tube-run at the feed tube, ramp-roll on the highway, spiral on the spiral, carpet-roll once on the floor.

## Kinds with no row

Glass, lamp windows and lamp posts have no row. READ in `src/table/physics.ts` (`build`): the bodies of the sim are walls, guides, rubbers, posts, bumpers, the blocks of the buildings, slings, bats and balls. The glass and the windows are not bodies, so the sim cannot see a ball touch them; no ball touched a lamp post in this run. Whether the picture shows a ball against glass or a window is UNKNOWN from this list: it would need a look at frames, which this order left out.

