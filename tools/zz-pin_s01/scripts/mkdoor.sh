#!/bin/bash
# usage: mkdoor.sh DIR OUTPREFIX FIRSTN
D=$1; P=$2; N0=$3
LBL="drawtext=text='piece 1 door   n %{eif\:n+$N0\:d}':x=16:y=h-36:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6"
cd $D
ffmpeg -y -loglevel error -framerate 60 -pattern_type glob -i 'f*.png' -vf "scale=960:540,$LBL" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 60 $P-every-frame-60fps.mp4
ffmpeg -y -loglevel error -framerate 60 -pattern_type glob -i 'f*.png' -vf "scale=960:540,$LBL,select='not(mod(n\,2))',setpts=N/30/TB" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 30 $P-every-second-30fps.mp4
ffmpeg -y -loglevel error -framerate 12 -pattern_type glob -i 'f*.png' -vf "scale=960:540,$LBL" -c:v libx264 -crf 16 -pix_fmt yuv420p -r 12 $P-slow12fps.mp4
ffmpeg -y -loglevel error -pattern_type glob -i 'f*.png' -vf "scale=384:216,drawtext=text='%{eif\:n+$N0\:d}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,tile=10x9:padding=3:margin=3" -frames:v 1 $P-sheet.png
md5sum $P-*.mp4 $P-sheet.png; ls -l $P-* | awk '{print $5, $9}'
