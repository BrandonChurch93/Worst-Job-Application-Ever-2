# Pinball result part: present calls and frames (film path)

Head: agent/c8s-pinball 777f77e5 (same lines in the join cb4be3a6). File src/pages/step3/index.ts. Frames MEASURED from src/pages/step3/film-events.json; seconds are film seconds of the scene; scene starts at film frame 4758.

| film frame | second | what the page does | lines |
|---|---|---|---|
| 7014 | 37.608 | event drain: the ball is through the street gate and rides the drain rail to the outlet under the table; the page scrolls down after 0.3 s over 0.55 s | 1513, LEAVE |
| 7085 | 38.796 | 0.2 s after the ball is held in the outlet: io.cursor.seal(false); io.cursor.release(); io.cursor.hurt('flattened', 0.6); events ball-open and flatten. The arrow lies flat on the outlet port. | 1481 to 1490 |
| 7116 | 39.300 | 0.5 s later: io.cursor.heal(); io.cursor.act('exhausted'); event peel-up | 1494 to 1498 |
| 7128 | 39.496 | 0.7 s after ball-open: phase result; the card and the Continue button rise over 0.55 s (to about frame 7161) | 1500, 1584 |
| 7146 to 7200 | 39.8 to 40.7 | the film's pointer eases from the outlet to the Continue button over 0.9 s, starting 1.2 s before the press; the arrow follows it | 1715 to 1717 |
| 7218 | 41.000 | pointer down for 0.2 s; event button-press | 1717, 1506 |
| 7248 | 41.500 | event page-turn; the unit ends at 42.0 s (frame 7278) | stage |

As it stands the arrow lies flat for 31 frames (7085 to 7116), stands 30 frames before the pointer leaves (7116 to 7146), travels 54 frames and waits 18 frames on the button.

The press: T.press = unit seconds - 0.5 - 0.5 (index.ts line 58), unit seconds from config film.units pinball (42). A longer wait before Continue needs that config number to grow (the Builder's file) or the press to be set apart from it.

Calls on the cursor used here today: seal, release, hurt(kind, seconds), heal(), act(acting). ACTING in src/cursor/body.ts line 7; DAMAGE line 9; 'exhausted' drags (body.ts line 646).

What I need from the acting helper to place the calls: the name and arguments of each new call or acting word (lie, pant, gather, rise), the least and the wished length of each in frames, and whether heal() and act('exhausted') at peel-up stay or go.
