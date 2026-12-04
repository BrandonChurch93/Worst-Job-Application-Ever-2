#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
W=../wreck/s18
rm -rf $W; mkdir -p $W
node ../wreck/frames.mjs --out $W/top --frames ${1:-10200} > $W/top.log 2>&1
git apply ../wreck/low-after.patch
node ../wreck/frames.mjs --out $W/low --frames ${2:-10200} > $W/low.log 2>&1
git apply -R ../wreck/low-after.patch
git diff | cmp -s - ../wreck/work18.patch && echo RESTORED > $W/done.log || echo NOTRESTORED > $W/done.log
