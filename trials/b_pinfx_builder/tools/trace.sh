#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.trace.ts
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6909,6910,6911,6912,6916,6917,6918 --format hd --columns 4 --keep --name stA >/dev/null 2>&1
echo "stA done"
tog() { # name, python replace old -> new
  python3 - "$1" "$2" "$3" <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); assert s.count(sys.argv[2])==1, sys.argv[1]
open(p,'w').write(s.replace(sys.argv[2],sys.argv[3]))
PY
  node pipeline/change002/pinfx-frames.mjs --event drain --frames 6910,6916 --format hd --columns 2 --keep --name "$1" >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.trace.ts $F
  echo "$1 done"
}
tog trCorona "0.61, 11, level * Math.max(0, 1 - comet * COMET.coronaOut)" "0.61, 11, 0 * level * Math.max(0, 1 - comet * COMET.coronaOut)"
tog trHeat "ball * 0.37, 3, glow, steel, FIRE.heat * flick" "ball * 0.37, 3, glow * (steel ? 1 : 0), steel, FIRE.heat * flick"
tog trBloom "0.23, 12, level * stand, 0, CALM.bloomUp" "0.23, 12, 0 * level * stand, 0, CALM.bloomUp"
cmp -s $F /home/user/workspace/tmp/lights.trace.ts && echo "restored"
