#!/bin/sh
# usage: drawoff.sh FROM TO "layers off" NAME ... : two-frame tests with layers of sequence 3's effects off, on the scratch tree only; B2 on;
# free column read before each draw; none under 850 MB; the effects file and the switches are put back at the end
G=/home/user/workspace/green; FX=$G/src/scenes/pinball/s03/effects.ts; SW=$G/src/scenes/pinball/switches.ts
FROM=$1; TO=$2; shift 2
cp /tmp/switches.green.ts $SW; printf "\nexport const farBall = 'D1'\n" >> $SW
while [ $# -ge 2 ]; do
  off="$1"; name="$2"; shift 2
  free=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
  echo "free MB before the draw $name: $free ($(TZ=America/Denver date +%H:%M:%S)); layers off: $off"
  [ "$free" -lt 850 ] && { echo "UNDER 850 MB: no draw"; break; }
  python3 /home/user/workspace/probe/offpatch.py /tmp/effects.s03.orig.ts $FX "$off"
  (cd $G && node tools/scene-frames.mjs --scene pinball --from $FROM --to $TO --step 1 --out /home/user/workspace/draw/$name > /home/user/workspace/draw/$name.draw.log 2>&1)
  echo "done $name $(TZ=America/Denver date +%H:%M:%S): $(ls /home/user/workspace/draw/$name 2>/dev/null | grep -c png) pictures"
done
cp /tmp/effects.s03.orig.ts $FX; cp /tmp/switches.green.ts $SW
echo "put back: effects $(md5sum $FX | cut -c1-8) switches $(md5sum $SW | cut -c1-8); free MB $(df -m /home/user/workspace | tail -1 | awk '{print $4}')"
