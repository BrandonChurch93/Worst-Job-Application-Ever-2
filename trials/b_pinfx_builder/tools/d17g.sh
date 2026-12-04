#!/bin/bash
# 6636 on the draft 17 lens: the glare under the ball. gL = the lamp before the ball off; gP = pool 0 too; gOFF = my three meshes hidden, my lights 0
cd /home/user/workspace/d15; C=src/table/pinfx.ts; L=src/table/real/lights/pinfx.ts; cp $C ../tmp/c.d17g.ts; cp $L ../tmp/l.d17g.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6636"
sed -i "s/power: lamp\[0\]! \* level \* (1 - comet) \* (1 - stand), reach: lamp\[2\]! \* BALL })/power: 0 * lamp[0]! * level * (1 - comet) * (1 - stand), reach: lamp[2]! * BALL })/" $L
$D --name gL >../d17g.out 2>&1; echo "gL $? $(date -u +%H:%M:%SZ)"
sed -i "s/slowBody: { pool: 0.45, light: 0.2,/slowBody: { pool: 0, light: 0,/" $C
sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
echo "hidden lines: $(grep -c 'mesh.visible = false' $L) light0: $(grep -c 'pool: 0, light: 0,' $C)"
$D --name gOFF >>../d17g.out 2>&1; echo "gOFF $? $(date -u +%H:%M:%SZ)"
cp ../tmp/c.d17g.ts $C; cp ../tmp/l.d17g.ts $L; md5sum $C $L | cut -c1-8; echo "DONE 0"
