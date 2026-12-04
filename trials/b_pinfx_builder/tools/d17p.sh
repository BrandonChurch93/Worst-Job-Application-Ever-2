#!/bin/bash
# what cuts the flame's west side on 6618: pA = the body pulled 3 balls toward the lens (cap lifted); pB = pull 0
cd /home/user/workspace/d15; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/l.d17p.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6618"
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="pull = mix(pull, min(uBall * ${RIDE.slowBody.pull.toFixed(2)}, 0.6 * max(-p.z - 1.0, 0.0)), step(17.5, aP.w));"; assert s.count(old)==1
open(p,'w').write(s.replace(old,"pull = mix(pull, min(uBall * 3.0, 0.9 * max(-p.z - 1.0, 0.0)), step(17.5, aP.w));"))
P
$D --name pA >../d17p.out 2>&1; echo "pA $? $(date -u +%H:%M:%SZ)"
cp ../tmp/l.d17p.ts $L
python3 - <<'P'
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="pull = mix(pull, min(uBall * ${RIDE.slowBody.pull.toFixed(2)}, 0.6 * max(-p.z - 1.0, 0.0)), step(17.5, aP.w));"; assert s.count(old)==1
open(p,'w').write(s.replace(old,"pull = mix(pull, 0.0, step(17.5, aP.w));"))
P
$D --name pB >>../d17p.out 2>&1; echo "pB $? $(date -u +%H:%M:%SZ)"
cp ../tmp/l.d17p.ts $L; md5sum $L | cut -c1-8; echo "DONE 0"
