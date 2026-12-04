#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event drain --frames 7024,7026,6720,6740,6822,6810 --format preview --crop 960,540 --shrink 0.49 --columns 2 --keep --name roofnew2 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
