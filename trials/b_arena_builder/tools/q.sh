#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8; H=/tmp/p674/head
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in (11770,12371)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/q-$1.log 2>&1; }
thu() { cp $H/src_arena_lava_slabs.ts $S; cp $H/src_arena_lava_index.ts $I; cp $H/src_arena_wounds_index.ts $W; }
cp $V/slabs.ts $S; cp $V/lava-index.ts $I; cp $V/wounds-index.ts $W; run QV
thu; run QN
run QO
cp $V/slabs.ts $S; cp $V/lava-index-hand.ts $I; cp $V/wounds-index.ts $W; run QM
thu; cp $V/slabs.ts $S; run QS
thu; cp $V/lava-index.ts $I; run QI
thu; cp $V/wounds-index.ts $W; run QW
cp $V/slabs.ts $S; cp $V/lava-index-hand.ts $I; cp $V/wounds-index.ts $W
echo done > /tmp/p674/q.done
