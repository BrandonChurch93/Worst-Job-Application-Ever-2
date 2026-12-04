#!/bin/bash
# label.sh SRC DST : every picture to 960x540 with "piece 4  n NNN" in the corner
src=$1; dst=$2; mkdir -p "$dst"
for f in "$src"/f*.png; do b=$(basename "$f" .png); n=$((10#${b#f} - 3516)); [ -f "$dst/$b.png" ] && continue
  ffmpeg -loglevel error -y -i "$f" -vf "scale=960:540,drawtext=text='piece 4   n $n':x=16:y=14:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6" "$dst/$b.png"; done
