#!/bin/bash
# OFF drafts in clean: my three meshes hidden; usage: doff.sh NAME FRAMES [format]
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.cur.ts
sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
echo "hidden lines: $(grep -c 'mesh.visible = false' $L)"
node pipeline/change002/pinfx-dbg.mjs --event drain --frames $2 --format ${3:-hd} --columns 1 --keep --name $1 >../doff.log 2>&1
cp ../tmp/lights.cur.ts $L; grep -a PROBLEMS ../doff.log | cut -c1-80; echo "DONE 0"
