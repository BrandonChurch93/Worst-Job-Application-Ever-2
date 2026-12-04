#!/bin/sh
# the look-down trial D1 on the scratch tree: 430 to 446 as laid, then 439, 440 with the top wall's flash and sparks off; files put back after
G=/home/user/workspace/green; FX=$G/src/scenes/pinball/s03/effects.ts; SW=$G/src/scenes/pinball/switches.ts
sh /home/user/workspace/probe/drawf.sh far_D1 430 446 1 "export const farBall = 'D1'"
cp /tmp/switches.green.ts $SW; printf "\nexport const farBall = 'D1'\n" >> $SW
free=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
echo "free MB before the draw far_D1_off: $free ($(TZ=America/Denver date +%H:%M:%S))"
if [ "$free" -ge 850 ]; then
  python3 /home/user/workspace/probe/offpatch.py /tmp/effects.s03.orig.ts $FX "blow sparks"
  (cd $G && node tools/scene-frames.mjs --scene pinball --from 439 --to 440 --step 1 --out /home/user/workspace/draw/far_D1_off > /home/user/workspace/draw/far_D1_off.draw.log 2>&1)
  echo "done far_D1_off $(TZ=America/Denver date +%H:%M:%S): $(ls /home/user/workspace/draw/far_D1_off | grep -c png) pictures"
fi
cp /tmp/effects.s03.orig.ts $FX; cp /tmp/switches.green.ts $SW
echo "put back: effects $(md5sum $FX | cut -c1-8) switches $(md5sum $SW | cut -c1-8); free MB $(df -m /home/user/workspace | tail -1 | awk '{print $4}')"
