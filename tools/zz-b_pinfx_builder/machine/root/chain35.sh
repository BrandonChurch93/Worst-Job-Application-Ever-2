#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7005,7008 --format hd --crop 470,350 --shrink 1 --columns 2 --keep --name off7005
echo STEP1
r --event flipper-save --frames 6912 --format preview --crop 960,540 --shrink 0.5 --columns 1 --keep --name off6912
cp /home/user/workspace/pinfx-page.keep.ts src/pages/step3/pinfx.ts
git status --short | head
echo DONE
