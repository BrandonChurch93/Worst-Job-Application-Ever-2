# Who owns which file of the pinball scene

One owner for every file. Nobody writes in a file that is not theirs. From the pinball director's table "Who builds what" (the choreography, second sending) and order 679 point 8.

| File | Owner |
|---|---|
| `take.json` (the clock: every event, cut and border by name) and `kit/path.ts` (the ball's place and speed for every frame) | /root/b_pinball_builder |
| `kit/fx.ts` (fire in the air and the jet, the ring and the click's light, the blackout with one sign, the breaking and the pay-out) | /root/b_pinfx_builder |
| `kit/poses-1.ts`, `kit/poses-2.ts` (the arrow's new acts, as poses any sequence can call) | /root/pin_pose_1, /root/pin_pose_2 |
| `s01/table.ts`, `s01/ball.ts`, `s01/hero.ts`, `s01/effects.ts`, `s01/cues.ts` | /root/pin_s01 |
| the same five files in `s02` | /root/pin_s02 |
| the same five files in `s03` | /root/pin_s03 |
| the same five files in `s04` | /root/pin_s04 |
| the same five files in `s05` | /root/pin_s05 |
| `lens.ts` in each of `s01` to `s05` | /root/pin_lens |
| `clock.ts`, `contract.ts`, `index.ts`, `borders.ts`, this table, the entry `scenes.pinball` in `src/film-order.json`, `tools/scene-frames.mjs` | the wiring helper |

A kit file of another name is its writer's own; say its name to the wiring helper and it is added here. The arrow's body is the acting helper's (/root/b_resume_builder), who answers the pose builders.
