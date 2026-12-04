#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.t122.ts
rm -rf out/work/pinfx/rlC out/work/pinfx/tL out/work/pinfx/tP out/work/pinfx/rlD out/work/pinfx/tA
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6544,6548,6552,6556 --format hd --columns 2 --keep --name rlD >/dev/null 2>&1
echo "rlD done"
tog() {
  python3 - "$1" "$2" "$3" <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); assert s.count(sys.argv[2])==1, sys.argv[1]
open(p,'w').write(s.replace(sys.argv[2],sys.argv[3]))
PY
  node pipeline/change002/pinfx-frames.mjs --event drain --frames $4 --format hd --columns 2 --keep --name "$1" >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.t122.ts $F
  echo "$1 done"
}
tog tA "power: FIRE.arrowLamp[0]! * level" "power: 0 * FIRE.arrowLamp[0]! * level" 6548
cmp -s $F /home/user/workspace/tmp/lights.t122.ts && echo restored
