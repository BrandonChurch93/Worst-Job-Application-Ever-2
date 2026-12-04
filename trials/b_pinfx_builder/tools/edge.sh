#!/bin/bash
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.edge.ts
i=0
for pat in "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/" "s/  b.mesh.visible = n > 0/  b.mesh.visible = false/" "s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" "s/XXXX/XXXX/"; do
  i=$((i+1)); cp ../tmp/lights.edge.ts $L; sed -i "$pat" $L
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6914 --format hd --columns 1 --keep --name edge$i >/dev/null 2>&1; echo "edge$i $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.edge.ts $L; echo "DONE 0"
