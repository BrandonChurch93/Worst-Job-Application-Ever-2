#!/bin/bash
cd /home/user/workspace/pv; L=src/table/real/lights/pinfx.ts
for v in "nohug:kind === 16" "nosmoke:layer === 4" "noshine:kind === 9" "noember:layer === 6 \&\& kind !== 9"; do
  n=${v%%:*}; c=${v#*:}; c=${c//\\/}
  cp ../tmp/lights.pv3.ts $L
  python3 - "$c" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
s=s.replace(old,"    if (n >= MOST) return\n    if (%s) return\n    b!.at.set([x, y, zz], n * 3)"%sys.argv[1]); open(p,'w').write(s)
P
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588,6636 --format preview --columns 2 --keep --name b4_$n >/dev/null 2>&1
  echo "$n $(date -u +%H:%M:%SZ)"
done
# the roof fire off: whose are the upright flames on 6609 and the band on 6588
cp ../tmp/lights.pv3.ts $L
sed -i "s/  b.mesh.visible = n > 0/  b.mesh.visible = false/" $L; echo "roof lines hidden: $(grep -c '  b.mesh.visible = false' $L)"
node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588,6609 --format preview --columns 2 --keep --name b4_noroof >/dev/null 2>&1
cp ../tmp/lights.pv3.ts $L
node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588,6609,6636 --format preview --columns 3 --keep --name b4_all >/dev/null 2>&1
echo "DONE 0"
