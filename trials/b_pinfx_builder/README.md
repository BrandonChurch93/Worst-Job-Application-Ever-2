# Trials of the pinball effects helper (b_pinfx_builder), saved as a record

Saved by order 677 (December 4). The old pinball scene is closed; nothing here is in the film. Every file is listed with its md5 in `MD5SUMS`.

The branch `wip/b_pinfx_builder` stands on a740715e (agent/c8s-pinfx, local head; one commit over the pushed d9bf0a2f: "a picture of the fire costs less to draw, and looks the same to the pixel"). The effects in the film's tip are the four files of d9bf0a2f: `src/table/pinfx.ts`, `src/table/real/lights/pinfx.ts`, `src/pages/step3/pinfx.ts`, `tests/pinfx.test.ts`.

## What lies where

- `patches/round3` to `round10f`: the effects files of each trial round of the slow run down the spiral, whole files with md5 lists and the scripts that made them from the round before. `round10/files` is the state the sheet critic took at draft (glass light, swells off while the flame is long); `round10e` the embers shed from the fire's outer half (not taken); `round10f` the arrow's warm light with its own fall (taken at draft as a step).
- `patches/stand177t`, `stand177u`: the stand (the ball at rest before the last save) with the crown of flames on the rim.
- `patches/cost-a740715e`: the commit a740715e as a patch and a bundle.
- `trees/<tree>-on-<commit>.patch`: `git diff HEAD` of each scratch tree against the commit it stands on, and `<tree>-untracked/` the files it had that are in no commit. `d15` and `mend` stand on 777f77e5 and hold, besides the effects, the pinball helper's draft 17 lens and speed trial (`src/config.ts`, `src/pages/step3/index.ts`, `moves.ts`, `views.ts`, `spent.ts`, `tempo.ts`): those parts are the pinball helper's work, kept here only so the patch applies. `d15` is the tree clip A was drawn from: round 10 with embers off. `clean` and `pin741` stand on fc6145c7 (the stand, trial 177u, and the strike on the steel ball). `pv` stands on cb4be3a6.
- `tools/`: the scripts used to draw single film frames, clips and sheets and to measure them (`pinfx-dbg.mjs` goes under `pipeline/change002/`; `dbg.sh`, `clip.sh`, `pair.py`, `st8.py` call it). They hold paths of the helper's machine.
- `snapshots/`: whole copies of the effects files at single trial steps, named by step.

Test files are stored with `.txt` added to their names so that no test runner picks them up.

No picture and no video is in this folder.
