#!/bin/bash
# the stray flames on the slow run: tO = no roof burns (TOWN.on empty)
cd /home/user/workspace/d15; C=src/table/pinfx.ts; cp $C ../tmp/c.d17t.ts
sed -i "s/export const TOWN = { on: \['street.firehouse', 'street.garage', 'street.police'\]/export const TOWN = { on: [] as string[]/" $C; echo "roofs off: $(grep -c 'TOWN = { on: \[\] as string\[\]' $C)"
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6600,6606 --name tO >../d17t.out 2>&1; echo "tO $? $(date -u +%H:%M:%SZ)"
cp ../tmp/c.d17t.ts $C; md5sum $C | cut -c1-8; echo "DONE 0"
