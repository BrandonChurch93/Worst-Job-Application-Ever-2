#!/bin/bash
# usage: mkpiece.sh SRC(dir with all frames) OUTDIR
S=$1; O=/home/user/workspace/out
rm -rf /tmp/p2door /tmp/p2piece; mkdir /tmp/p2door /tmp/p2piece
for n in $(seq 230 316); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/p2door/$f; done
for n in $(seq 0 6 285); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/p2piece/$f; done
echo "door $(ls /tmp/p2door | wc -l) piece $(ls /tmp/p2piece | wc -l)"
/tmp/mkdoor.sh /tmp/p2door $O/piece-1-door-b-n230-316 230
cd /tmp/p2piece
ffmpeg -y -loglevel error -framerate 10 -pattern_type glob -i 'f*.png' -vf "scale=960:540,drawtext=text='piece 1   n %{eif\:n*6\:d}':x=16:y=h-36:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 10 $O/piece-1-rough-2b-n000-282-every6.mp4
ffmpeg -y -loglevel error -pattern_type glob -i 'f*.png' -vf "scale=384:216,drawtext=text='%{eif\:n*6\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,tile=8x6:padding=3:margin=3" -frames:v 1 $O/piece-1-rough-2b-sheet.png
md5sum $O/piece-1-rough-2b-*; ls -l $O/piece-1-rough-2b-* | awk '{print $5, $9}'
