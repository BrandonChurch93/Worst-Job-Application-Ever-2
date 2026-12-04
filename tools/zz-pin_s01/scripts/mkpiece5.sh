#!/bin/bash
# usage: mkpiece5.sh SRC(dir with frames) LAST(n of the last frame of the sequence) TAG
S=$1; L=$2; T=$3; O=/home/user/workspace/out
rm -rf /tmp/p5piece; mkdir /tmp/p5piece
for n in $(seq 0 6 $L); do f=$(printf "f%06d.png" $((3516+n))); [ -f $S/$f ] && ln -s $S/$f /tmp/p5piece/$f || echo "MISSING n $n"; done
K=$(ls /tmp/p5piece | wc -l); LAST=$(( (K-1)*6 )); echo "piece frames $K last n $LAST"
N=$(printf "%03d" $LAST)
cd /tmp/p5piece
ffmpeg -y -loglevel error -framerate 10 -pattern_type glob -i 'f*.png' -vf "scale=960:540,drawtext=text='piece 1   n %{eif\:n*6\:d}':x=16:y=h-36:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 10 $O/piece-1-rough-$T-n000-$N-every6.mp4
ffmpeg -y -loglevel error -pattern_type glob -i 'f*.png' -vf "scale=384:216,drawtext=text='%{eif\:n*6\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,tile=8x6:padding=3:margin=3" -frames:v 1 $O/piece-1-rough-$T-sheet.png
md5sum $O/piece-1-rough-$T-*; ls -l $O/piece-1-rough-$T-* | awk '{print $5, $9}'; ffprobe -v error -show_entries stream=width,height,nb_frames,r_frame_rate,codec_name -of csv=p=0 $O/piece-1-rough-$T-n000-$N-every6.mp4; ffprobe -v error -show_entries stream=codec_type -of csv=p=0 $O/piece-1-rough-$T-n000-$N-every6.mp4 | tr '\n' ' '
