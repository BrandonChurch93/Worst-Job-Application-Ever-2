#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8; H=/tmp/p674/head
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/q-$1.log 2>&1; }
thu() { cp $H/src_arena_lava_slabs.ts $S; cp $H/src_arena_lava_index.ts $I; cp $H/src_arena_wounds_index.ts $W; }
v9() { cp $V/slabs.ts $S; cp $V/lava-index.ts $I; cp $V/wounds-index.ts $W; }
A="11756,11770,11800,12000,12192,12312"
B="11616,11640,11668,11670,11678,11690,11704,11716"
thu; run LN $A
v9; cp $V/lava-index-light.ts $I; run LW $A
thu; run LO $A
v9; run LV $A
echo done > /tmp/p674/lightA.done
v9; run MO $B
v9; cp $V/lava-index-light.ts $I; run MW $B
v9; run MN $B
v9; cp $V/lava-index-hand.ts $I
echo done > /tmp/p674/light.done
