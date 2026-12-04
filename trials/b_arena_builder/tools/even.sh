#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8; H=/tmp/p674/head
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/$1.log 2>&1; }
thu() { cp $H/src_arena_lava_slabs.ts $S; cp $H/src_arena_lava_index.ts $I; cp $H/src_arena_wounds_index.ts $W; }
mend() { cp $V/slabs.ts $S; cp $V/lava-index-hand.ts $I; cp $V/wounds-index.ts $W; }
A="12363,12364,12366,12368,12370,12372,12374,12376"
B="12362,12378,12380,12382,12384,12386,12388,12389"
thu; run PN $A
mend; run PW $A
thu; run PO $A
echo done > /tmp/p674/evenA.done
thu; run QN $B
mend; run QW $B
thu; run QO $B
mend
echo done > /tmp/p674/even.done
