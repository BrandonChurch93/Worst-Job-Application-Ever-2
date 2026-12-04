#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
W=../wreck/s16
rm -rf $W/new $W/newtop $W/done.log
node ../wreck/frames.mjs --out $W/new --frames 9850,9900 > $W/new.log 2>&1
git apply ../wreck/above-off.patch
node ../wreck/frames.mjs --out $W/newtop --frames 9850,9900,9980,10060,10200 > $W/newtop.log 2>&1
git apply -R ../wreck/above-off.patch
git diff | cmp -s - ../wreck/work17.patch && echo RESTORED > $W/done.log || echo NOTRESTORED > $W/done.log
