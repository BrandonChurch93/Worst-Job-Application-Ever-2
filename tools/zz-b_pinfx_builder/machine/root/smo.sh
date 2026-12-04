#!/bin/bash
F=5917,5925,5960,6050
for t in repo:on pin741:off; do d=${t%%:*}; n=${t##*:}
cd /home/user/workspace/$d && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format preview --crop 960,540 --shrink 0.25 --columns 4 --keep --name smo$n > /home/user/workspace/smo$n.log 2>&1; echo "$n EXIT $?"
cd /home/user/workspace/$d && node pipeline/change002/pinfx-frames.mjs --event drain --frames 5960 --format hd --crop 1920,1080 --shrink 0.25 --columns 1 --keep --name smohd$n > /home/user/workspace/smohd$n.log 2>&1; echo "$n hd EXIT $? (1 = only the tool's own sheet step)"
done
