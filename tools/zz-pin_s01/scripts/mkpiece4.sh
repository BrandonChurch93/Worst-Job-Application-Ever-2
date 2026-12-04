#!/bin/bash
# usage: mkpiece3.sh SRC(dir with all frames) DOORFROM DOORTO
S=$1; A=$2; B=$3; O=/home/user/workspace/out
rm -rf /tmp/p4door /tmp/p4piece; mkdir /tmp/p4door /tmp/p4piece
for n in $(seq $A $B); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/p4door/$f; done
for n in $(seq 0 6 285); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/p4piece/$f; done
echo "door $(ls /tmp/p4door | wc -l) piece $(ls /tmp/p4piece | wc -l)"
/tmp/mkdoor.sh /tmp/p4door $O/piece-1-door-g-n$A-$B $A
cd /tmp/p4piece
ffmpeg -y -loglevel error -framerate 10 -pattern_type glob -i 'f*.png' -vf "scale=960:540,drawtext=text='piece 1   n %{eif\:n*6\:d}':x=16:y=h-36:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 10 $O/piece-1-rough-4-n000-282-every6.mp4
ffmpeg -y -loglevel error -pattern_type glob -i 'f*.png' -vf "scale=384:216,drawtext=text='%{eif\:n*6\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,tile=8x6:padding=3:margin=3" -frames:v 1 $O/piece-1-rough-4-sheet.png
md5sum $O/piece-1-rough-4-*; ls -l $O/piece-1-rough-4-* | awk '{print $5, $9}'
