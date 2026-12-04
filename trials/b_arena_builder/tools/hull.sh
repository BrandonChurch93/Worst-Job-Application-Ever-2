#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8; H=/tmp/p674/head
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/$1.log 2>&1; }
A="11668,11670,11672,11674,11676,11678"
cp $V/slabs.ts $S; cp $H/src_arena_lava_index.ts $I
cp $H/src_arena_wounds_index.ts $W; run HN $A
cp $V/wounds-index.ts $W; run HW $A
cp $H/src_arena_wounds_index.ts $W; run HO $A
cp $V/slabs.ts $S; cp $V/lava-index-hand.ts $I; cp $V/wounds-index.ts $W
echo done > /tmp/p674/hull.done
