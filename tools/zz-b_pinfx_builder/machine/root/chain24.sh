#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6906,6907,6908,6909,6910,6911,6912,6913,6914,6915,6916,6917,6918 --format preview --crop 960,540 --shrink 0.29 --columns 5 --keep --name stand13 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo STEP1
node $F --event flipper-save --frames 6910,6914 --format hd --crop 700,560 --shrink 1 --columns 2 --keep --name stand13hd 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
