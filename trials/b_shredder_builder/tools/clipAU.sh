#!/bin/bash
# the pass 2798 to 2935 as a clip, the frame number under each frame; true speed (60 a second) and a fifth of it (12 a second)
cd /home/user/workspace/scratch
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
VF="scale=960:540:flags=lanczos,pad=960:584:0:0:color=0x1b1b1d,drawtext=fontfile=$FONT:text='frame %{eif\:n+2798\:d}':x=(w-tw)/2:y=548:fontsize=26:fontcolor=0xffdc78,drawtext=fontfile=$FONT:text='TRIAL, draft, lens B, uncommitted on c73385a2 over join cb4be3a6':x=8:y=566:fontsize=11:fontcolor=0xcdc8be"
ffmpeg -y -loglevel error -framerate 60 -start_number 2798 -i keep/pass1/frame-%06d-hd-draft.png -vf "$VF" -c:v libx264 -crf 16 -pix_fmt yuv420p AU/passAU-60.mp4; echo "EXIT clip60 $?"
ffmpeg -y -loglevel error -framerate 12 -start_number 2798 -i keep/pass1/frame-%06d-hd-draft.png -vf "$VF" -c:v libx264 -crf 16 -pix_fmt yuv420p AU/passAU-12.mp4; echo "EXIT clip12 $?"
ls -la AU/*.mp4 | awk '{print $5, $9}'
