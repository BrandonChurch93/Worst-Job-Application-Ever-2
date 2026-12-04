#!/bin/bash
# which of my two lights lays the cream on the trough floor (critic 14:20Z): trial 6610 at draft on the d15 lens, round-4 files
cd /home/user/workspace/d15; C=src/table/pinfx.ts; L=src/table/real/lights/pinfx.ts
cp ../patches/round4/src__table__pinfx.ts $C; cp ../patches/round4/src__table__real__lights__pinfx.ts $L
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6610"
python3 - <<'P'
p='src/table/pinfx.ts'; s=open(p).read(); old="slowBody: { pool: 0.45, light: 0.5,"; assert s.count(old)==1
open(p,'w').write(s.replace(old,"slowBody: { pool: 0.45, light: 0,"))
P
$D --name vA >../d15e.out 2>&1; echo "A $? $(date -u +%H:%M:%SZ)"
cp ../patches/round4/src__table__pinfx.ts $C
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read(); old="power: lamp[0]! * level * (1 - comet) * (1 - stand), reach: lamp[2]! * BALL })"; assert s.count(old)==1
open(p,'w').write(s.replace(old,"power: 0 * lamp[0]! * level * (1 - comet) * (1 - stand), reach: lamp[2]! * BALL })"))
P
$D --name vB >>../d15e.out 2>&1; echo "B $? $(date -u +%H:%M:%SZ)"
cp ../patches/round4/src__table__real__lights__pinfx.ts $L
md5sum $C $L | cut -c1-10; echo "DONE 0"
