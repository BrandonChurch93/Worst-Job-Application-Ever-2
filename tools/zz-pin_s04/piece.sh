#!/bin/bash
# piece.sh DIR OUT.mp4 : labelled frames of DIR (every sixth frame) to a silent film 960 by 540, ten pictures a second; black share by frame.
set -e
D=$1; O=$2
rm -rf ${D}l; /home/user/workspace/label.sh $D ${D}l >/dev/null
rm -rf /tmp/pseq && mkdir /tmp/pseq; i=0; for f in ${D}l/f*.png; do printf -v k "%03d" $i; cp $f /tmp/pseq/$k.png; i=$((i+1)); done
ffmpeg -loglevel error -y -framerate 10 -i /tmp/pseq/%03d.png -vf "scale=960:540" -c:v libx264 -pix_fmt yuv420p -crf 20 -an $O
for s in 0 12; do ffmpeg -loglevel error -y -framerate 1 -start_number $s -i /tmp/pseq/%03d.png -frames:v 1 -vf "scale=480:270,tile=4x3" ${D}-sheet-$s.png; done
python3 - $D <<'P'
import sys,glob
from PIL import Image
import numpy as np
for f in sorted(glob.glob(sys.argv[1]+'/f*.png')):
    a=np.asarray(Image.open(f).convert('L')); n=int(f[-8:-4])-3516
    print(n, round(float((a<20).mean()),2), end='; ')
print()
P
ffprobe -v error -show_entries stream=width,height,nb_frames,codec_name -show_entries format=duration,size -of default=nw=1 $O | tr '\n' ' '; md5sum $O
