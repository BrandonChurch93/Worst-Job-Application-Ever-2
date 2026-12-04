#!/bin/bash
# REVIEW tier of the stand, ON then OFF, in clean
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts
F=6906,6910,6914,6916,6918
node pipeline/change002/pinfx-dbg.mjs --event drain --frames $F --format hd --tier review --columns 1 --keep --name r1on >../r1on.log 2>&1; echo "on $? $(date -u +%H:%M:%SZ)"
cp $L ../tmp/lights.cur.ts
sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
echo "hidden lines: $(grep -c 'mesh.visible = false' $L)"
node pipeline/change002/pinfx-dbg.mjs --event drain --frames $F --format hd --tier review --columns 1 --keep --name r1off >../r1off.log 2>&1; echo "off $? $(date -u +%H:%M:%SZ)"
cp ../tmp/lights.cur.ts $L; echo "DONE 0"
