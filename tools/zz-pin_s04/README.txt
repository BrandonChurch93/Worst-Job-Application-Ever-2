pin_s04's probes and tools, as they stand on his machine. Scratch, unread. Outside src: imported by nothing, run by no test
(the film's tests are tests/**/*.test.ts only), no switch needed.

scratch-frames.mjs   draws single frames of the whole film (the switch-off proof). Run from the repo's root as a copy there:
                     node scratch-frames.mjs --frames 3600 --out DIR   (its imports are written from the root).
zz-counts.test.ts    the counts of sequence 4 (out of frame, cut by the edge, under an eighth, edge on, steel larger, throw, least height).
                     Copied into tests/ for one run of vitest and taken out again.
zz-gone.test.ts      the effects layer of sequence 4 drawn on takes that lack names or lay two names on one frame (the take's reader stood in
                     for): no throw, no number that is not finite. Copied into tests/ for one run.
zz-chk.test.ts       a probe of the same kind (places in the picture). Copied into tests/ for one run.
count.ts             an older probe of the counts, written from the folder above the repo.
label.sh             label.sh SRC DST: every drawn frame to 960 by 540 with "piece 4  n NNN" in the corner.
piece.sh             piece.sh DIR OUT.mp4: labelled frames to a silent film and two sheets.
take-base.sh         the base taken as FILES into the clone on wip/pin_s04-2 (wiring's steps), my own files kept on top.
s04-hero.struckTurn.scratch.ts   sequence 4's hero layer with its own word struckTurn, off as it stands here. On, a blow the take names on a
                     stretch where he only rides (the Street's top wall) is played by the pose kit's struckRide. Less its top line it lies as
                     src/scenes/pinball/s04/hero.ts; it needs a kit/poses-2.ts that has struckRide and the kits of the lay. Imported by nothing here.
zz-turn.test.ts      how far his point turns from one frame to the next and over two, on the frames of this sequence, through the lens that is laid;
                     writes two lists to the path in ZZOUT. Copied into tests/ for one run.
