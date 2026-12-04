#!/bin/bash
cd /home/user/workspace/pv; L=src/table/real/lights/pinfx.ts
for v in "hug:kind === 16" "crown:layer === 1" "ember:layer === 6"; do
  n=${v%%:*}; c=${v#*:}
  cp ../tmp/lights.pv3.ts $L
  python3 - "$c" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
s=s.replace(old,"    if (n >= MOST) return\n    if (%s) return\n    b!.at.set([x, y, zz], n * 3)"%sys.argv[1]); open(p,'w').write(s)
P
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6634,6636 --format preview --columns 2 --keep --name b2_$n >/dev/null 2>&1
  echo "$n $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.pv3.ts $L
