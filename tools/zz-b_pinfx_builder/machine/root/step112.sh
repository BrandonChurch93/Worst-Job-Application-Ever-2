#!/bin/bash
/home/user/workspace/chain18.sh
cd /home/user/workspace/repo && npx vitest run tests/pinfx.test.ts 2>&1 | grep -E "^\s*Tests " ; echo "VITEST2 EXIT ${PIPESTATUS[0]}"
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6909,6913,6975 --format hd --crop 1920,1080 --shrink 0.25 --columns 3 --keep --name lamp112 > /home/user/workspace/lamp112.log 2>&1; echo "FRAMES EXIT $?"
