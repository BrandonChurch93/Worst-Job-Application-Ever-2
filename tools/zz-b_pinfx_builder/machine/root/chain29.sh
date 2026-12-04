#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
sed -i 's/^  corona: 2.6,/  corona: 1.0,/; s/^  arrowLamp: \[6, 0.7, 1.5\],/  arrowLamp: [0, 0.7, 1.5],/' src/table/pinfx.ts
git diff --stat src/table/pinfx.ts | tail -1
r --event last-shot --frames 7008 --format hd --crop 470,350 --shrink 1 --columns 1 --keep --name exp-off
r --event riot-blackout --frames 6822 --format hd --crop 470,350 --shrink 1 --columns 1 --keep --name exp-off2
git checkout src/table/pinfx.ts
r --event flipper-save --frames 6915,6916,6917,6918,6919,6920,6921,6922 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name leave17
echo DONE
