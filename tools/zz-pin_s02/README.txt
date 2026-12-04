SCRATCH, UNREAD: the scratch folder of pin_s02 (piece 2 of the pinball scene, THE GRIND), pushed on order 715 of Dec 4.
Nothing here is part of the film. Nothing here is imported by any file under src or tests. There is no switch because nothing here is reached:
the folder lies outside src, the scene gathers only src/scenes/pinball/kit/*.ts and src/scenes/pinball/s0*/*.ts.
Pushed is not joined and not read: wiring lays nothing from this folder.

probes/     Measuring scripts, byte for byte as they lay untracked in the repo's root (scratch-*.ts, scratch-frames.mjs).
            Their imports are written from the repo's root: copy one to the root and run it there (npx vite-node scratch-NAME.ts).
            scratch-frames.mjs draws frames of the film with the switch as it stands (Thursday's proof: --frames 4104).
tools/      Shell and python helpers that lay in /tmp: take-base.sh (the base taken as files), label.py and label23.py (corner labels on
            drawn frames), var.sh, var2.sh, var3.sh (one-off tries of single lines laid off, in a drawing copy only).
*.scratch.ts  Files that would replace a source file outright. Line 1 of each names that file and its md5 at the head it was pushed on.
            s02-lens-*.scratch.ts are local stand-in lenses and a dead stash; the lens is pin_lens's file.
rough1-on-8fdcbd99/  The first rough stand-in of sequence 2 (old clock, n 480 to 749) from a side worktree on the scene base 8fdcbd99,
            with the lines it added to src/scenes/index.ts as a text file. Dead since the take and the kits exist.
