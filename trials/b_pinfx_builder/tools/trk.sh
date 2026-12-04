#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.tk.ts
for k in 0 1 2 3 4 5; do
  python3 - $k <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); a="for (let k = 0; k < RIDE.hug; k++) {"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"for (let k = %s; k < %s + 1; k++) {"%(sys.argv[1],sys.argv[1])))
PY
  rm -rf out/work/pinfx/k$k
  node pipeline/change002/pinfx-frames.mjs --event drain --frames 6552 --format hd --columns 1 --keep --name k$k >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.tk.ts $F
  echo "k$k done"
done
cmp -s $F /home/user/workspace/tmp/lights.tk.ts && echo restored
