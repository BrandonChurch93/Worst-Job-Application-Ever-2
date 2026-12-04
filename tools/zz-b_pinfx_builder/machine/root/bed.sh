#!/bin/bash
cd /home/user/workspace/repo && node pipeline/change002/pinfx-frames.mjs --event drain --frames 6600,6760,6975 --format hd --crop 1920,1080 --shrink 0.25 --columns 3 --keep --name bedB > /home/user/workspace/bedB.log 2>&1; echo "AFTER EXIT $?"
/home/user/workspace/chain18.sh
cd /home/user/workspace/repo && npx vitest run tests/pinfx.test.ts 2>&1 | grep -E "^\s*Tests " ; echo "VITEST2 EXIT ${PIPESTATUS[0]}"
