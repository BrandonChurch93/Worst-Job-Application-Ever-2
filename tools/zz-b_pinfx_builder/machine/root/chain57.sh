#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event inbox-take --frames 6125,6130,6133,6137,6141,6147,6159,6165,6176 --format preview --crop 960,540 --shrink 0.45 --columns 3 --keep --name storm40
echo SHEET
/home/user/workspace/chain18.sh
