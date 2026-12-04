# What the finish helper held outside the repo

Saved under Order 677 at 2026-12-04 07:23Z. The finish unit itself (`src/cursor/stand/*`, `src/boss/finish/*`, `tests/b-finish.test.ts`, the tools `pipeline/change002/finish-shots.mjs` and `finish-sheets.mjs`, the notes `pipeline/change002/finish.md`, the report pictures) was already whole on `agent/b-finish` at `7ec5b123`; this branch starts there. There was no trial in hand and no patch that was not committed.

These small scripts lay in /tmp and nowhere else. They are records, not tools of the build: they read pictures from /tmp and from `out/work/finish-shots/`, which are gone.

- `t6proof.py`: measures the tallest flame and the figure's top in the harness film view and lays out `report-t6-power.png`.
- `t5proof.py`: the same for `report-t5-power.png`.
- `sheet.py`, `face.py`, `face2.py`: crops and brightness readings for the fourth task's proofs.
- `p2.py`, `p4.py`, `ed.py`, `ed2.py`: one time edits of the source, already applied and committed.
- `measure.test.ts.txt`: a one time reading of `finishState` at three sets of marks (named `.txt` so no test run picks it up).
- `sheets-walk.mjs`: an early lay-out of the walk sheets, replaced by `pipeline/change002/finish-sheets.mjs`.
- `counts-film.json`: draw calls and triangles for each harness shot at the film tier, as read on November 28.
- `acting.new.txt`: a draft of `src/boss/finish/acting.ts` from the second task, replaced by what was committed.
- `npm-test-db0b0929.log.txt`: the output of the whole `npm test` on `db0b0929` (EXIT 1, 43 failed).
