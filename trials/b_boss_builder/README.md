# Boss trials on the old fight, kept as a record

Stopped by ORDER 677 on December 4, 2026. Nothing here is in a film or on the site. Trials only.

## The last cut in hand: trial 18, cut 18m

- File: `patches/wip18m.patch`, md5 `ae725073f5d13233dab1bcafff2282dc`.
- It is `git diff -- src/boss ':!src/boss/film/shots.ts'` taken on commit `bd814772` with `src/film-order.json` changed as on that Thursday draw.
- Laid under it when it was drawn: the camera's row L2, `patches/L2-laid.patch`, md5 `901d818b6f819582b29549ba6aa62daa` (the camera helper's work), and the arena's ground v9, `patches/ground-v9-laid.patch`, md5 `2dc3cf9b2adb1372b759e35f51904a1b` (the arena helper's work).
- To lay it: `git checkout -- src/boss`, `git apply patches/L2-laid.patch`, `git apply patches/wip18m.patch`.
- State: not sheeted, not judged by the critic. `npx tsc --noEmit -p .` exit 0 on that tree.

## Figures of cut 18m

- MEASURED, probe of own frames 12007 to 12096: 2 of 90 frames rise, both the legs' top (own 12059 by 1.13, own 12060 by 1.03); no rise of the hull.
- MEASURED, changed pixels per two frames at 640 by 360, 8 levels or more, the picture without the left part where he stands: 12,094 on played 11640, 18,870 on played 11668, one step down on the way (played 11658, by 149), 40,578 on played 11670.
- MEASURED, lamps, lamp-coloured pixels in the machine's box per frame: a step of 923 on own 12013, of 2,760 on own 12016, of 947 (the eye) on own 12019.
- MEASURED, played 11770 at 960 by 540, his box x 400 to 560 by y 95 to 245 against Thursday's boss on the same ground and lens: 0 pixels.
- NOT DONE: the glass, the sheet, the proof form, the proof on the later shots, the vent fire that stands on the cap's left end on played 12363.

## The other files

- `patches/boss-fall-trial-1.patch` to `boss-fall-trial-17.patch`, `wip17*.patch`, `wip18a.patch` to `wip18l.patch`: earlier cuts, each replaced by the next. `wip17r.patch` (md5 `c9f7e6c5942953087a07d71b9f7e60e6`) is trial 17 without the cap's turn, the one the critic judged.
- `patches/ground-laid.patch`, `ground-mine-lean0.patch`, `v7-laid.patch`: grounds laid under earlier cuts.
- `patches/MD5SUMS`: md5 of every patch.
- `tools/`: the draw, count and sheet scripts as they were run, with their paths under `/tmp` left as they were.
- `probes/`: the probe tests as text. To run one, copy it into `tests/` without the `.txt` ending.
- The notes: `pipeline/change002/boss.md`.
