# Who owns which file of the pinball scene

One owner for every file. Nobody writes in a file that is not theirs. From the pinball director's table "Who builds what" (the choreography, second sending) and order 679 point 8.

| File | Owner |
|---|---|
| `take.json` (the clock: every event, cut and border by name), `take-plan.json`, `take-targets.json` and `kit/path.ts` (the ball's place and speed for every frame, the slowed clock) | /root/b_pinball_builder |
| `kit/fx.ts` (fire in the air and the jet, the ring and the click's light, the blackout with one sign, the breaking and the pay-out) | /root/b_pinfx_builder |
| `kit/poses-1.ts`, `kit/poses-2.ts` (the arrow's new acts, as poses any sequence can call) | /root/pin_pose_1, /root/pin_pose_2 |
| `s01/table.ts`, `s01/ball.ts`, `s01/hero.ts`, `s01/effects.ts`, `s01/cues.ts` | /root/pin_s01 |
| the same five files in `s02` | /root/pin_s02 |
| the same five files in `s03` | /root/pin_s03 |
| the same five files in `s04` | /root/pin_s04 |
| the same five files in `s05` | /root/pin_s05 |
| `lens.ts` in each of `s01`, `s02` and `s03` | /root/pin_lens |
| `s04/lens.ts`, `s05/lens.ts` (passed from pin_lens by the pinball director, 2:30 AM MT Dec 4) | /root/pin_pose_1 |
| `kit/lens/views.ts` (views 1 to 10) and the rest of the folder `kit/lens/` but `late.ts` | /root/pin_lens |
| `kit/lens/late.ts` (views 11 to 20, passed from pin_lens on its own word) | /root/pin_pose_1 |
| `kit/seat.ts`, `kit/poses-2-stand.ts` | /root/pin_pose_2 |
| the folder `kit/poses-1-sheet/` (a draw tool for stills; nothing of the film reads it) | /root/pin_pose_1 |
| `kit/fx-pay.ts` (the breaking and the pay-out of sequence 5: reads the switches breakCoilLip, breakDoor, breakHqDoors by name and draws no shards where one is off) | /root/pin_fx_pay |
| `kit/page-field.ts` (the white field under the pipe, a rough stand-in, part name `pinball-page-field`: reads the switch pageField by name and draws nothing before shot5.6) | /root/pin_pose_2 |
| `kit/s02-standin.ts` | /root/pin_s02 |
| `kit/s03-names.ts`, `kit/s03-standin.ts` | /root/pin_s03 |
| `kit/standin-s04.ts`, `kit/standin-s04-take.ts` (stand-ins, to fall away as the real ones come) | /root/pin_s04 |
| `kit/s05-shape.ts`, `kit/s05-standin-take.ts`, `kit/s05-hero.ts`, `kit/s05-machine.ts`, `kit/s05-fx.ts`, `kit/s05-room.ts`, `kit/s05-cues.ts`, `kit/s05-body.ts` | /root/pin_s05 |
| `kit/table-lights.ts` | /root/pin_table_lights |
| `kit/table-parts.ts` | /root/pin_table_parts |
| `clock.ts`, `take-now.json` (the one list of targets for the spans the path has not measured; it falls away span by span as the take measures them), `contract.ts`, `index.ts`, `borders.ts`, `switches.ts` (the scene's own picture switches; a value changes on the pinball director's word only), this table, the entry `scenes.pinball` in `src/film-order.json`, `tools/scene-frames.mjs` | the wiring helper |

A kit file of another name is its writer's own; say its name to the wiring helper and it is added here. The arrow's body is the acting helper's (/root/b_resume_builder), who answers the pose builders.
