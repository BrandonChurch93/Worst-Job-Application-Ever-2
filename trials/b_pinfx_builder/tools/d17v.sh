#!/bin/bash
# the fire's own light on the slow run, on the draft 17 lens: usage d17v.sh FRAMES "name high light" ...
cd /home/user/workspace/d15; C=src/table/pinfx.ts; cp $C ../tmp/consts.d17cur.ts; F=$1; shift
for v in "$@"; do set -- $v
cp ../tmp/consts.d17cur.ts $C
python3 - "$2" "$3" <<'P'
import sys,re
p='src/table/pinfx.ts'; s=open(p).read(); n=len(re.findall(r"slowBody: \{ high: [0-9.]+, pool: 0.45, light: [0-9.]+,",s)); assert n==1
open(p,'w').write(re.sub(r"slowBody: \{ high: [0-9.]+, pool: 0.45, light: [0-9.]+,","slowBody: { high: %s, pool: 0.45, light: %s,"%(sys.argv[1],sys.argv[2]),s))
P
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames $F --name $1 >../d17v.out 2>&1; echo "$1 $? $(date -u +%H:%M:%SZ)"
done
cp ../tmp/consts.d17cur.ts $C; echo "DONE 0"
