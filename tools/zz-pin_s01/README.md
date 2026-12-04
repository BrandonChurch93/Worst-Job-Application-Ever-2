# pin_s01: scratch, unread

Scratch of the builder of sequence 1 of the pinball scene (HIRED, the scene's frames 0 to 199), pushed on order 715 (Dec 4) so that nothing
lies on one machine only. NOTHING HERE IS READ, JOINED OR USED: no file of the film, of the tests or of the tools imports a file of this
folder. The folder lies outside the compiler's and the tests' reach (tsconfig includes src and tests; the tests are tests/**/*.test.ts).
There is no switch because nothing here can run by itself: it is OFF by standing apart.

- probes/: small measuring tests. To run one, copy it into tests/ (its imports are written from there), run it with vitest, delete it.
  zz-count (the fault count: out, cut, small, edgeOn, jump), zz-turn and zz-turn2 (how far he turns from frame to frame), zz-hit (the launch's
  blow and the names of the take), zz-pos (his place and size in the picture, written to /tmp/pos678.json), zz-f (the same on named frames),
  zz-lensall (the lens's pose on every half frame, as one md5), zz-door (the door's figures), probe (the table's measures).
- scripts/: shell and python helpers with this machine's paths in them. mkpiece*.sh, mkhead*.sh, mkdoor.sh make the rough piece, the head
  proof and the door proof from drawn frames with ffmpeg; takebase.sh takes the base as files; arrow.py reads the arrow's tone in his glass;
  grey*.py read the door's far wings; chg.py compares frames.
- lens-standins/: two early stand-ins for the lens of sequence 1, used before pin_lens's lens was on the real take. They REPLACED
  s01/lens.ts outright in scratch, so they lie here under names ending .scratch.ts and not beside the read file. Superseded; never to be laid.
- switch-copies/: two copies of the film's switch file as they were handed round early on Dec 4, kept as text. Not the film's switch file.
- lens-trials-T121-F.txt: numbers of pin_lens's tables tried in scratch for ruling T121 F, and what was seen. Ruled "not taken now" (T121 I).

Not here, by the rules: films, strips, sheets and drawn frames (no pictures or clips into git).
