#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6900,6902,6904,6906,6907,6908,6909,6910,6911,6912,6913,6914,6915,6916,6917,6918,6919,6920,6921,6922 --format preview --crop 960,540 --shrink 0.29 --columns 5 --keep --name stand14 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo STEP1
node $F --event flipper-save --frames 6906,6912,6918 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name stand14hd 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo STEP2
node $F --event flipper-save --frames 6672,6822,6846 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name flash14 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
