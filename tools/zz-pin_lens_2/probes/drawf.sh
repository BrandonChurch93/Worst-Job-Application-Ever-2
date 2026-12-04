#!/bin/sh
# usage: drawf.sh OUTNAME FROM TO STEP [farBall word or none] : a draw on the scratch tree `green` as it lies (never pushed); the far ball's switch
# laid in the scratch switches for the draw; free column read first; none under 850 MB; stopped at 800
SW=/home/user/workspace/green/src/scenes/pinball/switches.ts
cp /tmp/switches.green.ts $SW
[ -n "$5" ] && [ "$5" != none ] && printf "\n$5\n" >> $SW
free=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
echo "free MB before the draw $1: $free ($(TZ=America/Denver date +%H:%M:%S)); switches md5 $(md5sum $SW | cut -c1-8); click.h md5 $(md5sum /home/user/workspace/green/src/scenes/pinball/kit/lens/click.h.ts | cut -c1-8)"
[ "$free" -lt 850 ] && { echo "UNDER 850 MB: no draw"; exit 1; }
cd /home/user/workspace/green
node tools/scene-frames.mjs --scene pinball --from $2 --to $3 --step ${4:-1} --out /home/user/workspace/draw/$1 > /home/user/workspace/draw/$1.draw.log 2>&1 &
pid=$!
while kill -0 $pid 2>/dev/null; do
  f=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
  [ "$f" -lt 800 ] && { echo "UNDER 800 MB: draw stopped"; kill $pid; exit 2; }
  sleep 3
done
tail -1 /home/user/workspace/draw/$1.draw.log
echo "done $1 $(TZ=America/Denver date +%H:%M:%S); pictures: $(ls /home/user/workspace/draw/$1 | grep -c png); free MB $(df -m /home/user/workspace | tail -1 | awk '{print $4}')"
