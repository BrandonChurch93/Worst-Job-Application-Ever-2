#!/bin/bash
# usage: mkhead.sh SRC A B
S=$1; A=$2; B=$3; O=/home/user/workspace/out
rm -rf /tmp/phead; mkdir /tmp/phead
for n in $(seq $A $B); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/phead/$f; done
cd /tmp/phead; echo "head $(ls | wc -l)"
LBL="drawtext=text='piece 1 head   n %{eif\:n+$A\:d}':x=16:y=h-36:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6"
ffmpeg -y -loglevel error -framerate 60 -pattern_type glob -i 'f*.png' -vf "scale=960:540,$LBL" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 60 $O/piece-1-head4-n$A-$B-every-frame-60fps.mp4
ffmpeg -y -loglevel error -pattern_type glob -i 'f*.png' -vf "scale=384:216,drawtext=text='%{eif\:n+$A\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,tile=7x6:padding=3:margin=3" -frames:v 1 -q:v 3 $O/piece-1-head4-sheet.jpg
md5sum $O/piece-1-head4-*; ls -l $O/piece-1-head4-* | awk '{print $5,$9}'
