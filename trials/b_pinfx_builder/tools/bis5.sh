#!/bin/bash
cd /home/user/workspace/pv; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.bis5.ts
for v in "noshine:kind === 9" "noember:kind === 2"; do
  n=${v%%:*}; c=${v#*:}
  cp ../tmp/lights.bis5.ts $L
  python3 - "$c" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
s=s.replace(old,"    if (n >= MOST) return\n    if (%s) return\n    b!.at.set([x, y, zz], n * 3)"%sys.argv[1]); open(p,'w').write(s)
P
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588 --format hd --columns 1 --keep --name b5_$n >/dev/null 2>&1
  echo "$n $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.bis5.ts $L
sed -i "s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588 --format hd --columns 1 --keep --name b5_nofloor >/dev/null 2>&1
cp ../tmp/lights.bis5.ts $L
echo "DONE 0"
