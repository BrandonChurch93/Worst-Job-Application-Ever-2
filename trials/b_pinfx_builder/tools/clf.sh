#!/bin/bash
# whose are the other small leaves on 6918 (draft): fS = the steel balls' embers off; fW = the air mesh hidden too
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/l.clf.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6918"
sed -i "s/^      if (steel \&\& i % 2) continue$/      if (steel) continue/" $L; echo "steel embers off: $(grep -c '^      if (steel) continue$' $L)"
$D --name fS >../clf.out 2>&1; echo "fS $? $(date -u +%H:%M:%SZ)"
sed -i "s/^  f.mesh.visible = n > 0$/  f.mesh.visible = false/" $L; echo "air off: $(grep -c '^  f.mesh.visible = false$' $L)"
$D --name fW >>../clf.out 2>&1; echo "fW $? $(date -u +%H:%M:%SZ)"
cp ../tmp/l.clf.ts $L; md5sum $L | cut -c1-8; echo "DONE 0"
