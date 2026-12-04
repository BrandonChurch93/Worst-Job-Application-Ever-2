# trials/b_fight_builder

Kept as a record on order 677 (Dec 4). Nothing here is part of the film or the site; no source file is changed by this folder.

- `patches/`: trial patches of the fight helper that are in no commit. `MD5SUMS` lists their md5.
  - `order674-fight-watch-trial-1.patch`: choreo.ts only; applies on 0afb9869 and on bd814772. He watches the machine fall (own frames 12004 to 12062).
  - `TRIAL-stamps-1.diff`, `fight-arc-trial-3/4-on-489248d3.patch`, `fight-scratch-trial4-on-29bb76a6.patch`, `trial-r5-9063-9066-on-61f46841.patch`: older trials, each named for its base.
- `notes/`: the fight helper's records (FIGHT-CUES.md with its dated rows, tables, maps, census).
- `tools/`: the scripts and probes used for the order 674 draws and sheets (they expect paths of the helper's sandbox).
- `cue-sheet/`: the source of `src/boss/fight/score.ts`: `cues.json` and `fight.py` (command `ts` generates score.ts), the map of the track in bars and beats (`map.json`, numbers only), and the sheets written from them. No sound file is here.
- `tools/fight-look.mjs`: the script that draws a list of frames through the film's lens (copied to `pipeline/change002/zz-look.mjs` for a run, never committed there).
- `scratch/`: working lists and two parked patches (`parked-butt-0152.patch`, `spear-south.patch`).
