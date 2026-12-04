#!/bin/bash
cd /home/user/workspace/wjae
date -u
node pipeline/change002/pinball-clip.mjs --from 20.5 --to 22.5 --dir /tmp/clip-review --tier review --fine 20.8834-21.0167,21.7834-21.8167,21.9167-21.95,22.05-22.0834,22.1834-22.2167,22.3167-22.35,22.45-22.4834
echo "clip done $?"
date -u
ffmpeg -y -loglevel error -framerate 60 -i /tmp/clip-review/%04d.png -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -an -movflags +faststart /tmp/pinball-frenzy-review.mp4
echo "mp4 done $?"
cp /tmp/v/tshow.none2.ts src/table/show.ts
node pipeline/change002/pinball-frames.mjs --at 21.6167,21.65,21.6667 --name ring --format preview --tier review --tiles /tmp/pv-none
echo "none done $?"
cp /tmp/v/tshow.cur.ts src/table/show.ts
echo restored
date -u
