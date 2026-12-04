#!/bin/bash
# bisect what draws the orange band on the cage's hoop at trial 6588 (pv tree)
cd /home/user/workspace/pv; L=src/table/real/lights/pinfx.ts
for v in "hug:kind === 16" "ember:layer === 6" "smoke:layer === 4" "crown:layer === 1"; do
  n=${v%%:*}; c=${v#*:}
  cp ../tmp/lights.pv2.ts $L
  python3 - "$c" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
s=s.replace(old,"    if (n >= MOST) return\n    if (%s) return\n    b!.at.set([x, y, zz], n * 3)"%sys.argv[1]); open(p,'w').write(s)
P
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6588 --format preview --columns 1 --keep --name bis_$n >/dev/null 2>&1
  echo "$n $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.pv2.ts $L
