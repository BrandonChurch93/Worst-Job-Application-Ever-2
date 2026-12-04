#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
sed -i 's/^  tenth: 10,/  tenth: 1000000,/; s/^  embers: 13,/  embers: 0,/' src/table/pinfx.ts
git diff --stat | tail -1
node $F --event flipper-save --frames 6672,6822,6916,6920,6928,6914 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name off12 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
git checkout src/table/pinfx.ts
git status --short | head -3
node $F --event flipper-save --frames 6672,6822,6916,6920,6928,6914 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name on12 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
