# scratch, unread (order 715 of Dec 4, 2026)

Everything in this folder is scratch of the pinball scene's lens work on sequences 4 and 5 and of acts 5 and 8. None of it is read by the critic, none
of it is joined, and nothing imports it. It lies outside `src` on the director's ruling, so the scene cannot gather it. The film's switch
(`scenes.pinball.on` in `src/film-order.json`) is not touched by it.

- `late.*.scratch.ts`: older trial copies of `src/scenes/pinball/kit/lens/late.ts`. All are BEHIND the read file. The first line of each names the file
  it would replace, that file's md5, and the trial's own md5 without that line.
- `late.lays.scratch.ts`: the one trial AHEAD of the read file: the read file plus two lays of view 16's numbers, each behind its own switch
  (`LAYS.arcTravels`, `LAYS.towerPasses`), both off; off, the view's numbers are the read file's. Reckoned by projection only, no frame drawn.
- `late.meet.scratch.ts`: a trial ahead of `late.lays.scratch.ts`: a third switch (`LAYS.crownMeets`, read only while `LAYS.towerPasses` is on) brings
  the lens level with him on the tower so that each floor's rail stands over his crown before he breaks it; the arc's lay no longer widens the
  glass. All three switches off; off, the view's numbers are the read file's. Reckoned by projection only when pushed, no frame drawn.
- `s04-lens.new.scratch.ts`: a trial of `src/scenes/pinball/s04/lens.ts`.
- `scene-pinball-kit-lens-late.e1.scratch.ts`: a trial of `tests/scene-pinball-kit-lens-late.test.ts`, for the trial `late.e1`.
- `tests/zz-*.test.ts`: measuring probes (they print numbers; they prove nothing). They were run from the repo's `tests/` folder and import by
  `../src/...`: copy one there to run it with `npx vitest run tests/<name>`. Many were written against an older base and may not run on this one.
  `*.wt.test.ts` is a second probe that had the same name in another working tree.
- `scratch-frames.mjs`, `scratch-state.mjs`: draw film frames by number, and print the film's state. Run from the repo's root (they import `./tools/lib`).
- `proof.sh`, `thu.sh`: the switch-off proof (Thursday's film, one drawn frame, by sha256). They hold this machine's paths.
- `sheet.py`, `sheet2.py`, `sheet3.py`, `film.py`, `film2.py`, `occ.py`, `occ2.py`: sheets and strips from drawn frames, and counts on pictures.
- `J.patch`, `K.patch`: two diffs between trial copies of `late.ts` as they were passed between helpers.
- `take_true.json`, `basefiles.txt`: a copy of a take and a list of base files, kept as they lay.

No picture, film, strip, sheet or sound is here.
