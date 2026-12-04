#!/bin/bash
# hide one group of the clear ball's fire pieces on the given frames (clean tree, preview); usage: bis3.sh FRAMES "name:cond" ...
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.bis3.ts; F=$1; shift
for v in "$@"; do
  n=${v%%:*}; c=${v#*:}
  cp ../tmp/lights.bis3.ts $L
  python3 - "$c" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="    if (n >= MOST) return\n    b!.at.set([x, y, zz], n * 3)"
assert s.count(old)==1
s=s.replace(old,"    if (n >= MOST) return\n    if (%s) return\n    b!.at.set([x, y, zz], n * 3)"%sys.argv[1]); open(p,'w').write(s)
P
  node pipeline/change002/pinfx-dbg.mjs --event drain --frames $F --format hd --columns 1 --keep --name bisH_$n >/dev/null 2>&1
  echo "$n $(date -u +%H:%M:%SZ)"
done
cp ../tmp/lights.bis3.ts $L
echo "DONE 0"
