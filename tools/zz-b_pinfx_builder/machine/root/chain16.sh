#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6804,6822,6840,6852,6918,6684 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name look8 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
grep -c "ERROR\|INVALID" /home/user/workspace/chain16.log
echo DONE
