#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7005,7014,7015,7016 --format hd --crop 520,380 --shrink 1 --columns 2 --keep --name core34
echo SHEET
/home/user/workspace/chain18.sh
