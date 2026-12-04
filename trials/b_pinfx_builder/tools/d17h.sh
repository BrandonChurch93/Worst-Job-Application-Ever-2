#!/bin/bash
# 6636, 6610 on the draft 17 lens: the lamp before the ball on the slow run. usage: d17h.sh "name share lift" ...
cd /home/user/workspace/d15; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/l.d17h.ts
for v in "$@"; do set -- $v
cp ../tmp/l.d17h.ts $L
python3 - "$2" "$3" <<'P'
import sys
p='src/table/real/lights/pinfx.ts'; s=open(p).read()
old="z: h.z0 + ez * off + (v[16]! - v[7]!) * lk, colour:"; assert s.count(old)==1
s=s.replace(old,"z: h.z0 + ez * off + (v[16]! - v[7]!) * lk + %s * BALL * Math.min(1, 2 * (1 - rate)), colour:"%sys.argv[2])
old="power: lamp[0]! * level * (1 - comet) * (1 - stand), reach:"; assert s.count(old)==1
s=s.replace(old,"power: lamp[0]! * level * (1 - comet) * (1 - stand) * (1 - (1 - %s) * Math.min(1, 2 * (1 - rate))), reach:"%sys.argv[1])
open(p,'w').write(s)
P
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6636,6610 --name $1 >../d17h.out 2>&1; echo "$1 $? $(date -u +%H:%M:%SZ)"
done
cp ../tmp/l.d17h.ts $L; md5sum $L | cut -c1-8; echo "DONE 0"
