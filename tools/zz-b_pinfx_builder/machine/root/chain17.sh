#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6804,6822,6846 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name proof1 2>&1 | tail -1 | cut -c1-160; echo "EXIT ${PIPESTATUS[0]}"
node $F --event flipper-save --frames 6911,6915,6919,6923,6927,6928,6930,6932 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name hold8 2>&1 | tail -1 | cut -c1-160; echo "EXIT ${PIPESTATUS[0]}"
node $F --event flipper-save --frames 6666,6672,6678,6684,6689,7010 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name rail8 2>&1 | tail -1 | cut -c1-160; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
