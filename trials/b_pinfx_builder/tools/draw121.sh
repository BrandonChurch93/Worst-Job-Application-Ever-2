#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.t121.ts
rm -rf out/work/pinfx/rlC out/work/pinfx/tL out/work/pinfx/tP
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6548,6552 --format hd --columns 2 --keep --name rlC >/dev/null 2>&1
echo "rlC done"
tog() {
  python3 - "$1" "$2" "$3" <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); assert s.count(sys.argv[2])==1, sys.argv[1]
open(p,'w').write(s.replace(sys.argv[2],sys.argv[3]))
PY
  node pipeline/change002/pinfx-frames.mjs --event drain --frames $4 --format hd --columns 2 --keep --name "$1" >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.t121.ts $F
  echo "$1 done"
}
tog tL "const power = FIRE.lightPower * (steel" "const power = 8 * FIRE.lightPower * (steel" 6548,6916
tog tP "  for (const pool of pools) {" "  for (const pool of [] as number[][]) {" 6548
cmp -s $F /home/user/workspace/tmp/lights.t121.ts && echo restored
