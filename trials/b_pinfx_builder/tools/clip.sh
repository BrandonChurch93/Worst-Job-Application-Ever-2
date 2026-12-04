#!/bin/bash
# clip.sh TREE NAME FIRST LAST : every second film frame FIRST..LAST at the preview format (960x540), draft, then a silent clip at 30 pictures a second
cd /home/user/workspace
FR=$(seq -s, $3 2 $4)
bash tmp/dbg.sh $1 $2 $FR tmp/$2 --format preview
D=$1/out/work/pinfx/$2; rm -rf tmp/$2.seq; mkdir -p tmp/$2.seq; i=0; MISS=0
for f in $(seq $3 2 $4); do if [ -s $D/$f.png ]; then ln -s /home/user/workspace/$D/$f.png tmp/$2.seq/$(printf %05d $i).png; i=$((i+1)); else MISS=$((MISS+1)); fi; done
ffmpeg -nostdin -v error -y -framerate 30 -i tmp/$2.seq/%05d.png -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -an tmp/$2.mp4; echo "CLIP EXIT $? pictures $i missing $MISS $(stat -c %s tmp/$2.mp4) bytes $(date -u +%H:%M:%SZ)"
