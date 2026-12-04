#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7008,7012,7013,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name core20
echo STEP1
r --event flipper-save --frames 6908,6909,6910,6911,6912,6913,6914,6915,6916,6917,6918,6919 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name stand20
echo STEP2
r --event riot-blackout --frames 6846,6822,6120,6140,6160,6180 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name town20
echo STEP3
r --event flipper-save --frames 6912 --format hd --crop 960,540 --shrink 0.5 --columns 1 --keep --name hd6912
echo DONE
