#!/bin/bash
/home/user/workspace/chain18.sh
cd /home/user/workspace/repo && npx vitest run tests/pinfx.test.ts 2>&1 | grep -E "^\s*Tests |FAIL|AssertionError|expected" | head -12; echo "VITEST2 EXIT ${PIPESTATUS[0]}"
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6908,6910,6912,6914,6916 --format hd --crop 1920,1080 --shrink 0.25 --columns 5 --keep --name save115 > /home/user/workspace/save115.log 2>&1; echo "FRAMES EXIT $?"
