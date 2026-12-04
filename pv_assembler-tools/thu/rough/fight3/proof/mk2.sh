#!/bin/bash
# mk2.sh DIR : two strips (two samples / eight samples) from proof2-{draft,review}-{1260,5604}.png in DIR
# each strip: whole picture 2 s each; the cap 3 times as large 2 s each; the word 9 times as large 2 s each
A=$1; cd /tmp/thu/rough/fight3/proof
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
T="fontfile=$FONT:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6:x=12:y=12"
B="fontfile=$FONT:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6:x=12:y=h-th-12"
mk() {
 I=""; for k in 1 2 3; do I="$I -loop 1 -t 2 -i $A/proof2-$1-1260.png -loop 1 -t 2 -i $A/proof2-$1-5604.png"; done
 ffmpeg -v error -y $I -filter_complex "[0:v]drawtext=$T:text='$2, scene frame 1260 (bar 16.1)'[a];[1:v]drawtext=$T:text='$2, scene frame 5604 (bar 54.1)'[b];[2:v]crop=320:180:640:360,scale=960:540:flags=neighbor,drawtext=$T:text='$2, scene frame 1260, the cap 3 times as large'[c];[3:v]crop=320:180:310:180,scale=960:540:flags=neighbor,drawtext=$T:text='$2, scene frame 5604, the cap 3 times as large'[d];[4:v]crop=108:60:852:450,scale=972:540:flags=neighbor,crop=960:540:12:0,drawtext=$B:text='$2, scene frame 1260, the word 9 times as large'[e];[5:v]crop=108:60:426:234,scale=972:540:flags=neighbor,crop=960:540:6:0,drawtext=$B:text='$2, scene frame 5604, the word 9 times as large'[f];[a][b][c][d][e][f]concat=n=6:v=1,fps=10,format=yuv420p[o]" -map "[o]" -c:v libx264 -crf 12 $3; echo "EXIT $? $3"; md5sum $3 | cut -c1-32; stat -c %s $3; ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 $3; }
mk draft "two samples a frame as in pass 3" fight-proof-2_two-samples-a-frame-as-pass-3_scene-frames-1260-and-5604_head-0b947836_silent.mp4
mk review "eight samples a frame" fight-proof-2_eight-samples-a-frame_scene-frames-1260-and-5604_head-0b947836_silent.mp4
