#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event flipper-save --frames 6915,6916,6917,6918,6919,6920,6921,6922 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name leave18
echo STEP1
r --event last-shot --frames 6822,6680,6912,7002,7008,7014 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name plume18
echo DONE
