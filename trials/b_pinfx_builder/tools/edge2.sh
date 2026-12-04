#!/bin/bash
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.edge.ts
for ln in 1751 2032; do
  cp ../tmp/lights.edge.ts $L; sed -i "${ln}s/  b.mesh.visible = n > 0/  b.mesh.visible = false/" $L; grep -c "  b.mesh.visible = false" $L
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6914 --format hd --columns 1 --keep --name edgeL$ln >/dev/null 2>&1; echo "edgeL$ln $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.edge.ts $L; echo "DONE 0"
