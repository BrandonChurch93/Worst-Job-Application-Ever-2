#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/$1.log 2>&1; }
v9() { cp $V/slabs.ts $S; cp $V/lava-index.ts $I; cp $V/wounds-index.ts $W; }
A="12193,12199,12205,12211,12217,12223"
v9; run AV $A
v9; cp $V/lava-index-light.ts $I; run AW $A
v9; run AO $A
v9; cp $V/lava-index-hand.ts $I
echo done > /tmp/p674/open.done
