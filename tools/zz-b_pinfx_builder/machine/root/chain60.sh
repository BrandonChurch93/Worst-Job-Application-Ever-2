#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event riot-blackout --frames 6672,6822,6912 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name cap58
echo SHEET
/home/user/workspace/chain18.sh
