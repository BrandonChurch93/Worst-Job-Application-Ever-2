#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event riot-blackout --frames 6822,6846,6860 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name town23
echo STEP1
r --event last-shot --frames 7003,7005,7008,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name core25
echo DONE
