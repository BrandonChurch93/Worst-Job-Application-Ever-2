#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck/fight-scene
node tools/scene-frames.mjs --scene fight --list > /tmp/wreck-r2/q/draw5-list.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/q/draw5-list.log
FIRST=$(sed -n 's/.*lies on frames \([0-9]*\) to.*/\1/p' /tmp/wreck-r2/q/draw5-list.log | head -1)
[ -z "$FIRST" ] && { echo "NO FIRST" >> /tmp/wreck-r2/q/draw5.log; echo "EXIT 9" >> /tmp/wreck-r2/q/draw5.log; exit 9; }
L=""; for n in 5384 5470 5498 5527 5556 5613; do L="$L,$((FIRST+n))"; done
node tools/scene-frames.mjs --scene fight --film-frames "${L#,},12832,12833" --out /tmp/wreck-r2/p3 > /tmp/wreck-r2/q/draw5.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/q/draw5.log
