#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
L=src/table/real/lights/pinfx.ts
cp $L /home/user/workspace/pinfx-lights.keep37.ts
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7005,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 2 --keep --name core23
echo STEP0
python3 - <<'PY'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
a="    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL,"; assert a in s
s=s.replace(a,"    if (time < -1) ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL,",1)
a="    pools.push([path[0]!, path[1]!, path[2]!, glow"; assert a in s
s=s.replace(a,"    if (time < -1) pools.push([path[0]!, path[1]!, path[2]!, glow",1)
open(p,'w').write(s)
PY
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expA
cp /home/user/workspace/pinfx-lights.keep37.ts $L
echo STEP1
python3 - <<'PY'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
a="    for (let i = 0; i < FIRE.flames && level > 0; i++) {"; assert a in s
s=s.replace(a,"    for (let i = 0; i < FIRE.flames && level > 0 && time < -1; i++) {",1)
open(p,'w').write(s)
PY
r --event last-shot --frames 7005 --format preview --crop 470,350 --shrink 1 --columns 1 --keep --name expB
cp /home/user/workspace/pinfx-lights.keep37.ts $L
git status --short | head -4
echo DONE
