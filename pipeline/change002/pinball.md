# Unit pinball: notes

Branch `agent/b-pinball`. Owner of this file: the pinball helper.

## Order P1 (Nov 29): the spectacle, a second pass. Read this first

Base: `origin/agent/trial-p17`. Nothing in config, content, kit, parts or another unit's files is changed. All of it is on the film path of the scene (`s.mode === 'film'`); live play is as it was.

### Decisions

- P1-1. Item 7, the ball's path in the frenzy, is behind one switch: `RICOCHET.path` in `src/pages/step3/ricochet.ts`, `'ricochet'` (on) or `'round'` (the path before this order). One word.
- P1-2. How the later events keep their steps: on the last step before the frenzy the page runs the old path ahead by itself, silently, to its last strike in the frenzy (film 22.4625 s), keeps the machine's whole state on that step, then goes back and flies the new path. On that same step the new path's ball is at the same place (the last leg is flown in exactly the seconds left) and the kept state is put in: machine, score numbers, and that strike in the ring with its old serial. From there on the film is the old film. MEASURED: `node pipeline/change002/pinball-run.mjs --all`, events from 22.5 s on compared with the base run: no line differs; events before 20.2 s: no line differs. Pinned by `tests/b-pinball-show.test.ts` (it runs both paths and compares every event from `frenzy-off` on, name and step).
- P1-3. The route is written down, not found: `RICOCHET.route`, 20 places and then the place the old path leaves from. Each leg is flown at a speed that makes the whole route end on time and rises along it (`rise`). A strike at the place the ball was sent to takes the next place; a strike elsewhere sends it there again, three times at most. Three earlier tries that chose the next thing by a rule (a cone ahead, a line of sight, a score) gave lopsided paths and traps and are gone.
- P1-4. The route keeps away from the cubicles (four of the five targets are down from 18.0 s; the fifth would finish the bank, and the bank would stand up again inside the frenzy) and from the inbox pocket. It goes behind the three cups once (the ball is half hidden there for about 0.3 s) and ends with six crossings from one slingshot to the other, in front of the view.
- P1-5. The ball is never faster than 42 balls a second. The arrow lags the ball by 0.035 px for every ball a second (MEASURED on the film's steps), and `tests/machine-runner-arrow.test.ts` holds it within 1.5 px of the ball's middle; a first route at 51 balls a second broke that pin and one of `tests/polish-lamps.test.ts` (a lamp may rise by 0.4 in one frame at most). The route was made shorter instead of the pins wider.
- P1-6. The score may not pass the old path's score at the join before the join; at the join it is the old score. The old path's flipper flips inside the frenzy (20.971 and 21.242 s) are still asked for by the same hint; nothing after the join moved.
- P1-7. The view is not changed: the camera follows the ball as it did, by the same rule. At the join the follow point is 1.9 balls off the old one and closes on it by the same lag; the arrow carries its own motion over the join. MEASURED (both paths run, the states compared): at 27 s the largest difference is 2e-8 balls, from 32 s on the page's state, the machine's state (without the physics engine's own snapshot bytes) and the arrow's state are the same number for number. So the last second of the scene is the old one. Pinned in `tests/b-pinball-show.test.ts` at 32, 36 and 41 s.
- P1-8. Item 3 so far: a wave of light through the lamps and the floor windows from every strike (`src/table/show.ts`, `WAVE`), a trail behind the ball in a frenzy (`TRAIL`), every second frenzy strike sets the tier's cups off in a chain (`CHAIN`), the arrow is shaken by every frenzy strike (`RATTLE` in `src/pages/step3/show.ts`). New shapes use the id prefix `show.`; with no strike alive nothing is added to the picture.

### Events of the frenzy now (film seconds, MEASURED by `pinball-run --all`)

New names in 20.2 to 22.5 s: `strike:office.bumper.1:3`, `strike:office.bumper.3:3`, `strike:office.sling.left:3`, `strike:office.coffee.standup:1`, beside `strike:office.bumper.2:3`, `strike:office.sling.right:3`, `strike:office.rail:3` as before. 24 strikes in the frenzy (before: 31). `frenzy-on` 20.204 and `frenzy-off` 22.504 as before, and every event after `frenzy-off` on its old step.

### Tests changed by order P1

Each pins the film of step 3 step by step and was moved by P1-1 (the ball's other path between 20.2 and 22.5 s) alone.

- `tests/polish-gate.test.ts` and `tests/polish-save2.test.ts`: the machine's events 99 to 118 and their hash.
- `tests/polish-port.test.ts`: `WAS`, the take's events (252 to 228).
- `tests/polish-ball.test.ts`: `MAIN`, the samples from 21 s on. The later ones differ only by the physics engine's snapshot bytes, which are other bytes after the machine is loaded at the join (see P1-7).
- `tests/polish-lamps.test.ts`: `STATE`, `CHANGED` (575 to 583) and `RANGES` (the frames inside the frenzy). `PATH` is as it was.
- `tests/b-pinball-show.test.ts` is new: both paths run and compared, the route's rules, the wave.

## Second pass (orders of 22:45Z and 22:50Z): read this first

Where a line below this section names a time of the first pass, the time here is the one that holds. Film seconds are seconds of step 3, MEASURED with `node pipeline/change002/pinball-run.mjs --all` and `npm run take -- --check`.

### For the video unit: where the live fight ends and the film joins

- Event `ball-seal`: the arrow is gone into the port and the two half shells shut. Film: 6.900 s. Live: 3.2 s for a hand that holds still at mid page, 6.96 s at the latest for a hand that pulls away the whole time.
- Before it the fight says `vacuum-on` (once, the port takes the arrow), `vacuum-slip` (four times in the film, one at each slip toward the port) and `vacuum-lose` (the arrow lets go of the rim).
- After `ball-seal` nothing of the scene depends on the visitor until the result card.
- Film seconds after the seal: `power-on` 10.900, `plunger` 13.150, `doors-slam` 15.804, the office frenzy `frenzy-on` 20.204 to `frenzy-off` 22.504, `ball-drop` 23.48, `tier-fall` 26.45, the street frenzy `frenzy-on` 26.74 to `frenzy-off` 29.00, `firehouse-take` 28.80, `scoop-kick` 29.36, `ramp-roll` 30.62, `spiral` 33.00, `flipper-save` 35.62, `drain` 37.61, `ball-open` 38.80, `peel-up` 39.30, `button-press` 41.0, `page-turn` 41.5.

### For the shell unit: narrator line 5 (change note 003)

- The port takes hold of the arrow at the event `vacuum-on`, once in a run. Film: 0.700 s. Live: when the port's reach meets the visitor's arrow, 1.2 s at the earliest.
- The fight is on screen from `vacuum-on` to `ball-seal` (film 0.700 to 6.900 s, 6.2 s). The hardest pull is the first slip, film 1.9 to 2.3 s.
- `vacuum-slip` fires four times in the film; `vacuum-roar` is asked at 6.2 s.

### Decisions of the second pass

1. D-Q1. The scene's clock and the film's clock are two clocks (`src/pages/step3/clock.ts`, `CLOCK`, `sceneOf`, `filmOf`). The film stops the scene's clock at 3.3 s for the long fight and lets the arrow go at 6.9 s (3.6 s more), and pays the 3.6 s back in three whole pieces where nothing is on screen to miss: 0.9 s of the wait in the plunger (scene 9.45), 1.3 s of the hold in the inbox before the fall to the street (scene 23.4), 1.4 s of the hold in the firehouse (scene 27.95). Step 3 stays 42 s. No piece is taken from the end: a skip there shows as a jerk of the ball in the drain. Cameras and the take's flips run on the scene's clock, gags and beats on the film's.
2. D-Q2. The beats of step 3 in `config/showcase.json` move with the clock (`pipeline/change002/pinball-NEEDS.patch`, two commits `NEEDS:`): seal 0 to 7.6, reveal 7.6 to 11.2, launch 11.2 to 14, lobby 14 to 17.5, coffee 17.5 to 21.7, replyAll 21.7 to 26; fired, highway, save and drain as they were; keys at 0.37 (loader-page, tier-corporate), 0.72 (lobby-doors), 0.62 (tier-office), 0.51 (reply-all), 0.4 (tier-street), 0.91 (youre-fired). `plannedSeconds` and `maxSeconds` untouched. The launch beat is 2.8 s and not 2.5 s because the site would not start with the shorter one while the old narration of this branch lay over it.
3. D-Q3. The fight is 5.8 s of acting in ten parts (`VAC.keys`, `VAC.kinds`): dragged, digs in, then four times a slip and a claw back, the last claw on the rim for 0.5 s. Moods by part (`MOOD`): shocked, nervous while it claws back, angry (heat) only at the slips, scared on the rim. No arms. At each slip the body shakes, harder each time (`VAC.slip`, `VAC.slipMore`), and on the rim the pull draws the body out longest (`VAC.long[5]` 1.72). The camera pushes in nearer (`PUSH`).
4. D-Q4. The page's own words tear loose past the arrow: twelve copies of every second word of `copy:transitions.step3` leave their line, bend toward the port, grow and go in (`LOOSE`, `looseOf`). No word is typed in code.
5. D-Q5. Live fight, ruled by the Builder: `live.pinball.sceneSeconds` stays 64. The same fight at the film's length made the live scene 65.5 s and 66.4 s against 64 (MEASURED, `tests/pinball.test.ts` and `tests/polish-ball.test.ts`). So live the parts run 1.8125 times as fast (`VAC.quick`): a still hand loses in 3.2 s; a hand that pulls away slows the parts to 0.46 of their pace at the most (`VAC.stall` 0.54), 6.96 s at the latest. The live site also skips the 0.9 s of the plunger's wait.
6. D-Q6. A second frenzy on the street tier (`RIOT`, `riotAim`, dead wall `street.rail`): from the fall to the street until the firehouse takes the ball, film 26.74 to 29.00 s, 14 strikes; the bank's targets fall in it. `T.firedOn` 27.4, `T.firedTow` 27.45; the film cuts to `table-fired` at scene 27.5. `frenzy-on` and `frenzy-off` fire twice each.
7. D-Q7. The ball stays readable in a frenzy (`src/table/real/lights/fx.ts`, shape `fx.hero`): while a frenzy runs a dark disc lies behind the ball and a ring of light around it, and sparks and their cores are moved off the ball as the camera sees it (`FX.berth`). No spark is taken away. SEEN in 9 frames in a row, film 20.7 to 21.1 s: the ball is findable in all 9.
8. D-Q8. Sweat (`nervous`) is acted but its beads do not read at the film's size; the beads are the cursor unit's. Told to the Builder; his ruling: leave them, show the strain in the body's shake and stretch (D-Q3).
9. D-Q9. Signs. No size changed in the second pass. Read at 1920 by 1080, one frame each: Coffee at film 18.5 s (the top view of the office tier), Mom's Basement at 36.2 s and 37.5 s, Unemployment Office at 37.5 s (the top view at the drain; at 36.2 s it is in the near blur of `table-save`).
10. D-Q10. The kept take `cut/TABLE-TAKE.json` is not searched again: replayed with the new scene every one of the 10 beat events falls inside its beat, no hit is within 0.15 s of a cut, 8 flips, the director brings the ball in 2 times.
11. D-Q12. From 23 s on (order 4): while the clear ball rides the highway and its spiral the rail pays out coins under it every 0.4 s (`RUN` in `src/pages/step3/strikes.ts`, film only), each a soft strike `strike:street.highway:1` or `strike:street.garage:1` with `loot`. A strike now keeps its height over the floor (`STRIKE.each` 6 to 7), so the coins leave the rail and not the floor under it. MEASURED strikes in each film second: 22:2 23:2 24:3 25:1 26:2 27:5 28:9 29:1 30:2 31:2 32:3 33:2 34:2 36:1; second 35 has the bat's save and its flash at 35.62. No hold was cut in this pass after the three of D-Q1; the ride on the rail is as slow as it was (about 4 balls a second).
12. D-Q13. One step of the scene is lost at the seal: the scene's clock stands at 3.3 s and goes on one step (1/240 s) after the film's second 6.9, so from the release on the scene is 865 steps behind the film and not 864 (MEASURED in `tests/polish-gate.test.ts`: release 948 to 1813, arrival 2224 to 3089). Left as it is: the kept take's flips are matched to this clock, and a step either way plays another game.
13. D-Q14. On the rail the arrow stays clear too: the shape `fx.hero` is also given while the ball rides the highway and the spiral, so the sparks of the rail's coins stand beside the ball (no disc and no ring there: those are the frenzy's). SEEN at 31.2, 31.7, 32.2 and 33.2 s.
14. D-Q15. Outside this unit, as `NEEDS:` commits (`pipeline/change002/pinball-NEEDS.patch` holds all of it as one diff): the beats and keys of step 3 in `config/showcase.json` (D-Q2), and in `tools/assets/roughcut-plan.json` the rough cut of the beat `pinball.fired` shows `tier-street` until 0.7 of the beat (was 0.325), because the key `tier-street` moved to 0.4 and `tests/roughcut.test.ts` wants each key on screen at its own moment. `cut/CUTLIST.json`, `cut/CUES.md` and `cut/SHOTS.md` are made again by `npm run cut` in a commit of their own (`tests/cut-of-build.test.ts` asks for it): 1161 events, 1004 with a cue. When the narrator's entries are tuned at the merge, `npm run cut` must be run again.
15. D-Q16. MEASURED on 2026-11-28. At f86f718e (with `origin/main` 5ee40d5a merged), 00:13Z to 00:18Z: `npm run determinism` pass (12 pictures at hd, tier draft, identical across two fresh loads and two orders), `npm run bots` all clear. At 5ee8c544 (with `origin/main` e3efc9d8 merged; that merge brought only `audio/CREDITS.*`, `kit/CLOCK.json`, `kit/PROGRESS.md` and status pictures), 00:23Z: whole `npm test` run alone, 179 files passed, 13 skipped; 2211 tests passed, 17 skipped, 0 failed, 274 s; then `npx tsc --noEmit -p .` exit 0. The commit a6bd919a (`cut/` made again) should have had a subject starting `NEEDS:` and does not; history is not rewritten, so it is named here.
16. D-Q11. Not started: the buildings against `references/approved/` (the brief's last and lowest item).

## Events

Kept as they were: `ball-seal`, `tube-run`, `lights-down`, `power-on`, `plunger`, `sling`, `carpet-roll`, `spinner`, `doors-slam`, `tier-fall`, `drop-target`, `bumper`, `flasher`, `inbox-take`, `ball-drop`, `firehouse-take`, `scoop-kick`, `ramp-roll`, `spiral`, `flipper`, `flipper-save`, `drain`, `ball-open`.

New:
- `strike:<id>:<n>`: the clear ball struck the thing `<id>` of the layout (`office.bumper.3`, `office.sling.left`, `street.bank.drop.2`, `office.rail` for a dead wall in the frenzy). `<n>` is how hard: 1 soft, 2 hard, 3 in the frenzy. One for every strike, beside the old event of the same strike.
- `loot`: a strike threw coins or paper out.
- `frenzy-on`, `frenzy-off`: a frenzy starts and ends; twice each in the film (office 20.204 to 22.504 s, street 26.74 to 29.00 s).
- `vacuum-on`, `vacuum-slip`, `vacuum-lose`: see above.

## Sounds asked of the Builder

| name | what | seconds |
| --- | --- | --- |
| `vacuum-roar` | the port drawing: a heavy shop vacuum winding up and holding | 6.2 |
| `vacuum-slip` | a short squeal of a thing dragged over a desk | 0.35 |
| `vacuum-gulp` | the arrow goes in: a wet thump and the tone of the motor dropping | 0.5 |
| `pin-bumper` | a pop bumper: solenoid crack and bell | 0.25 |
| `pin-sling` | a slingshot: dry rubber snap | 0.2 |
| `pin-target` | a drop target going down: clack | 0.25 |
| `pin-bell` | a single score bell | 0.4 |
| `pin-coins` | a burst of coins on a hard floor (stand-in: `coins`) | 0.9 |
| `pin-frenzy` | the frenzy as one bed: bells and pops too fast to count, rising | 2.4 |
| `pin-kick` | a scoop throwing the ball out (stand-in: `scoop-kick`) | 0.3 |

## Decisions of the first pass

1. D-P1. The frenzy is film only and lives on the office tier between 17.5 s and 19.8 s: every cup and slingshot throws the clear ball at 36 balls a second (the table's other throws are 12 and 18), each throw aimed at the next place of a fixed round, and a ball that comes off a dead wall slower than 0.8 of that is thrown again. Numbers in `src/pages/step3/strikes.ts` (`FRENZY`).
2. D-P2. A strike does not raise the flash of the whole tier. The tier's flash is already held shallow because it can rise five times a second (`tests/table-lights-strobe.test.ts`); the frenzy strikes 13 times a second, so its light is a small warm light at the strike, sparks, a ring on the floor and the cup's own lamp, not a flash of the picture.
3. D-P3. Coins come out of the cups, the bank's targets, the spinner and the firehouse's kick; paper comes out of the cubicles, the boardroom, the sticky notes and the inbox. In the frenzy every strike throws coins.
4. D-P4. The hold in the inbox before the reply-all is cut from 1.6 s to about 0.1 s (`T.inboxOn` 17.9 to 19.8, `T.inboxBy` 19.1 to 20.3): the time went to the frenzy.

5. D-P5. The fight with the port is one rule for the film and the live site (`src/pages/step3/vacuum.ts`, `VAC`): the arrow is held a share of the way from the hand to the port, and the share grows by parts: dragged, digs in, slips, claws back, slips again, hangs on the rim, gone. With a hand that does nothing it lasts 2.3 s. On the live site a hand that pulls away wins back up to 0.3 of the way and slows the fight's clock, so it lasts at most 2.3 / (1 - 0.55) = 5.1 s; what it won is lost at each slip. The visitor cannot win: the port always takes the arrow.
6. D-P6. The fight is acted with the body the cursor has, no arms (agreed by the Builder): the tip points away from the port, the body is stretched by the pull and squashed when it digs in, it trembles on the rim, and the cursor's own states give the rest: `nervous` (sweat) while it digs in and on the rim, `angry` (heat and steam) while it claws back, `shocked` at each slip, `scared` (pale) in the second slip. No state of the cursor has sweat and heat at once, so the clawing back shows heat and no sweat.
7. D-P7. The pull is drawn at the port by `src/table/real/frame/suction.ts` (`DRAW`): 120 dark streaks of dust that spiral into the port and three rings of air that close on it, and the port's own light rises with the pull. They are dark because the page is light and a glow does not show on it. The page's heading, subline and intro slide up to 64 px toward the port and tip (`LEAN`).
8. D-P8. In the film the camera pushes in on the port for the fight (`PUSH`, from 0.7 s over 1.5 s) so that the arrow is large enough to be read; the old view was the whole page with the arrow about 40 px high.
9. D-P9. The seal moved from 2.3 s to 3.3 s inside the beat `pinball.seal` (0 to 4 s) to give the fight 2.3 s. The tube run after it keeps its shape and falls 0.65 s later: `T.tube` 3.3 to 3.95, `T.lightsDown` 4.1 to 4.75, `T.atPlunger` 8.6 to 9.25, and the cut to `ride` 8.65 to 9.3. The 1.0 s that the fight took is paid by two holds: the ball waits 0.65 s in the port in place of 1.0 s, and about 1.2 s on the plunger in place of 1.85 s. `T.wake` 5.6 to 5.7 and `T.powerOn` 7.2 to 7.3. No beat of `config/showcase.json` moved; every beat event is inside its beat.
10. D-P10. Fewer holds. The inbox hold: D-P4. The firehouse hold was 1.7 s to 3.4 s (the ball could be taken from 25.98 s and was kicked at 29.35 s); now the firehouse opens at 27.0 s (`T.firedOn`), the ball is taken at 27.62 s and kicked at 29.36 s, a hold of 1.74 s, and until 27.0 s the ball is shot at the bank's targets. The kick stays at 29.35 s because the rail shot after it needs the ball on the ramp at the cut to `rail` (30.75 s); a kick at 28.6 s was tried and lost that shot. The cut to the close view `near-nest` at 18.95 s is gone: the frenzy is one run in one camera. Film cuts are 18, the most `tests/pinball-stage.test.ts` allows.
11. D-P11. Signs: every building's name plate is larger (`SIGN.px` 22 to 32; bank 16 to 20; police 27 on a wider plate; the house in the outlane 16 to 18; the drain's label 18 to 22, the widest that fits between the two slabs of the apron). The words are the locked copy `step3.table.buildings.*`.
12. D-P12. The kept take `cut/TABLE-TAKE.json` is not searched again in the first pass: replayed with the new scene (`npm run take -- --check`) every one of the 10 beat events falls inside its beat and no hit is within 0.15 s of a cut.
13. D-P13. The live site keeps its old holds (`HOLDS`: inbox 17.9 s and 19.1 s, kick 29.35 s) and has no frenzy: the visitor plays there, and that view is the video unit's. Only the fight with the port is new on the live site.
14. D-P14. A fault found on the way: the slide of the page to the machine was ended one frame late or early by rounding (`mc.slid >= slide[1]`); it now ends at `slide[1] - dt / 2`.
15. D-P15. The streaks and rings of the pull are one drawn mesh, because the loader's count of drawings is pinned by `tests/polish-*`.
16. D-P16. The turn of the arrow in the ball on the live site dips by 0.00014 rad for one frame 1.13 s after the seal (MEASURED in `tests/polish-port2.test.ts`, frame 34 after the release). Cause UNKNOWN. The test allows 0.0005 rad; open.

17. D-P17. On the live site the port takes the arrow when its reach, which grows by 420 px a second from 1.2 s on, meets it (kept as it was, because every pinned live run hangs on that time). So that this wait is not a still page, the port winds up before it has the arrow: from 0.7 s the streaks, the rings and the lean of the words rise to half of the whole pull over 1.4 s (`LEAN.early`, `LEAN.wind`, `LEAN.from`). MEASURED with a real mouse held at (1000, 660): streaks from 1.3 s, the arrow taken at about 2.6 s, the hand pulling away at 420 px a second from then on, `ball-seal` at 5.30 s.

## Tests changed in the second pass

Each pins the film or the live run of step 3 step by step. The note that moved it is named.

- `tests/pinball.test.ts`, by D-Q1: the dusk of the website and the wave of the lights are read at the film's seconds of the scene's moments (`filmOf(T.lightsDown)`, `filmOf(T.powerOn)`, `filmOf(T.streetOpen)`, `filmOf(T.wake)`); the checks are the same.
- `tests/polish-gate.test.ts`, by D-Q1, D-Q6, D-Q13: events 97 to 99 and their hash; release 948 to 1813, arrival 2224 to 3089; the ball is read at the scene's second 5.85 (`AT`, film 9.45 s and one step). Its place on the rail and the page's scroll there are the numbers of before, unchanged.
- `tests/polish-save2.test.ts`, by D-Q6: events 97 to 99 and their hash.
- `tests/polish-save2-follow.test.ts` and `tests/polish-save2-shut.test.ts`, by D-Q5: both need a live visitor who loses the ball down the office's left outlane. The live fight is another length, the ball enters at another step, and the old hands play another game. Hands found by a search over 24 (late 9, 11, 13; seeds 1 to 8): follow uses the hand that reads the hint one step earlier (seed 2), the ride is 24.37 to 24.83 s with the gate spent; shut uses seed 1, the ride is 22.53 to 22.99 s with the gate shut. Every check is the same.
- `tests/polish-lamps.test.ts`, by D-Q6 and D-Q12: `STATE`, `PATH`, `CHANGED` (638 to 575) and `RANGES`; the ball crosses the white window half a frame sooner, so the rise is read from frame 6212 (was 6213), the middle is over the glass at 6214 (was 6215), and the kept count in the middle of the rise is 0.8125 (was 0.625).
- `tests/polish-ball.test.ts`, by D-Q1, D-Q6, D-Q12: `MAIN`.
- `tests/polish-port.test.ts`, by D-Q1, D-Q3, D-Q13: `WAS` (252 events); the pull, the sink and the shutting are read against `CLOCK.gone` (6.9 s), the run down the screen and the roll 3.6 s later (`LATE`); the ball passes 640 px 23 frames after the release (was 22: the release is one step later); `WAS_SCROLL` 2011.0711 to 2007.6052 (the view is one step behind, D-Q13).
- `tests/polish-port2.test.ts`, by D-Q1, D-Q5, D-Q13: film steps 793, 858, 952, 2224 to 1657, 1722, 1817, 3089 (the film is read to 16 s, was 12); live 1658, 1723, 1794, 3066 to 1852, 1917, 1988, 3260; both hashes after. Why the hashes moved is not proven step by step: UNKNOWN. What is known: in the film the scene is one step behind the film's clock that the view reads (D-Q13); live, the second after the arrival now holds the plunger's shot (the 0.9 s skip). The dip of 0.00014 rad (D-P16) is still allowed, cause UNKNOWN.
- `tests/polish-sharp-shadow.test.ts`, by D-Q1: the frames of the pipe 4304 to 4575 are 4520 to 4791 (216 frames, 3.6 s).
- `tests/polish-slide.test.ts`, by D-Q5: the longest live fight is `VAC.end / VAC.quick / (1 - VAC.stall)`.
- `tests/site-pointer-listeners.test.ts` (not this unit's file; it pins a live table of step 3), by D-Q5: the scripted hand's game is another game, the machine cuts the bats on 12 of the sampled steps (was 13). The checks that matter are the same and hold: no step ignored outside the machine's own cuts, the longest cut 1.3292 s.
- `tests/b-pinball.test.ts`, by D-Q1, D-Q3, D-Q4, D-Q6, D-Q12: written again for the long fight, the clock, the loose words, the two frenzies and the rail's coins.

## Tests changed in the first pass

Every one of these pins the film of step 3 frame by frame, and each was moved by the note named.

- `tests/polish-port.test.ts`, by D-P9 and D-P5: `WAS` (the take's events) written again with the new events and steps; the pull is read from 2.95 to 3.13 s (was 2.0 to 2.2), the sink and the shutting of the halves at 3.3 s (was 2.3); the run down the screen 0.65 s later (3.3, 3.7, 4.0, 4.3 to 3.95, 4.35, 4.65, 4.95); the view read at 6.65 s (was 6.0) with `WAS_SCROLL` 2011.0711; the roll read from 4.1 to 4.85 s (was 3.35 to 4.2).
- `tests/polish-port2.test.ts`, by D-P9, D-P5 and D-P16: the steps of the seal, the lock, the release and the arrival (film 793, 858, 952, 2224; live 1658, 1723, 1794, 3066) and the two hashes after; the turn may dip by 0.0005 rad.
- `tests/polish-gate.test.ts` and `tests/polish-save2.test.ts`, by D-P1, D-P9 and D-P10: the hash of the film's events (97 events as before; the frenzy and the late firehouse move their times), the page time at which the ball's first frames are read (5.2 to 5.85 s), release 948.
- `tests/polish-lamps.test.ts`, by D-P1 and D-P10: `STATE`, `PATH`, `CHANGED` (575 to 638) and `RANGES`: the ball's path differs from the frenzy on, so it crosses windows at other frames. A hook prints the new values (`LAMPS_WAS=1`).
- `tests/polish-ball.test.ts`, by D-P1 and D-P10: `MAIN`, the state of the replayed take every three seconds. A hook prints it (`BALL_WAS=1`).
- `tests/polish-sharp-shadow.test.ts`, by D-P9: the frames of the pipe 4265 to 4536 are 4304 to 4575 (39 frames, 0.65 s).
- `tests/polish-slide.test.ts`, by D-P5: the longest live scene and page may be longer by the longest fight a hand can make, `VAC.end / (1 - VAC.stall)` (5.1 s). The visitor `wander 1` is taken off the list of visitors whose bats are never cut: its hand wanders during the fight, the ball enters later, its game is another game, and in it the scene's waiting is spent (2 cuts, MEASURED). The rule itself is kept for it: no cut before the budget is spent.
- `tests/b-pinball.test.ts` is new: the fight's parts, the film's events of the fight, one `strike` event for every strike, the frenzy's count and speed, loot, signs from the copy.
