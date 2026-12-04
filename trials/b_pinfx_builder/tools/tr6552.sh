#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.t123.ts
rm -rf out/work/pinfx/q0 out/work/pinfx/qH out/work/pinfx/qT out/work/pinfx/qS out/work/pinfx/qG
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6552 --format hd --columns 1 --keep --name q0 >/dev/null 2>&1
tog() {
  python3 - "$1" "$2" "$3" <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); assert s.count(sys.argv[2])==1, sys.argv[1]
open(p,'w').write(s.replace(sys.argv[2],sys.argv[3]))
PY
  node pipeline/change002/pinfx-frames.mjs --event drain --frames 6552 --format hd --columns 1 --keep --name "$1" >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.t123.ts $F
  echo "$1 done"
}
tog qH "for (let k = 0; k < RIDE.hug; k++) {" "for (let k = 0; k < 0; k++) {"
tog qT "for (let k = 0; k < RIDE.pieces; k++) {" "for (let k = 0; k < 0; k++) {"
tog qS "for (let i = 0; i < RIDE.smoke; i++) {" "for (let i = 0; i < 0; i++) {"
tog qG "if (ride > 0) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01" "if (ride > 9) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01"
cmp -s $F /home/user/workspace/tmp/lights.t123.ts && echo restored
