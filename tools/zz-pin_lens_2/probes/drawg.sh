#!/bin/sh
# usage: drawb.sh OUTNAME FROM TO STEP  : a draw on the scratch tree `base` (never pushed); free column read first; none under 850 MB; stopped at 800
cp /home/user/workspace/wjae/src/scenes/pinball/kit/lens/click.ts /home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover.ts /home/user/workspace/green/src/scenes/pinball/kit/lens/
free=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
echo "free MB before the draw: $free ($(TZ=America/Denver date +%H:%M:%S))"
[ "$free" -lt 850 ] && { echo "UNDER 850 MB: no draw"; exit 1; }
cd /home/user/workspace/green
node tools/scene-frames.mjs --scene pinball --from $2 --to $3 --step ${4:-1} --out /home/user/workspace/draw/$1 --film > /home/user/workspace/draw/$1.draw.log 2>&1 &
pid=$!
while kill -0 $pid 2>/dev/null; do
  f=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
  [ "$f" -lt 800 ] && { echo "UNDER 800 MB: draw stopped"; kill $pid; exit 2; }
  sleep 3
done
tail -3 /home/user/workspace/draw/$1.draw.log
echo "done $(TZ=America/Denver date +%H:%M:%S); pictures: $(ls /home/user/workspace/draw/$1 | grep -c png); free MB $(df -m /home/user/workspace | tail -1 | awk '{print $4}')"
