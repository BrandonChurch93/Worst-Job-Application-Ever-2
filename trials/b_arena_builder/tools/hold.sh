#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/q-$1.log 2>&1; }
A="11668,11670,11674,11678,11682,11686,11690,11704"
B="11706,11716,11726,11770,12420,12700,12894"
cp $V/lava-index.ts $I; cp $V/wounds-index.ts $W
cp $V/slabs.ts $S; run JO $A
cp $V/slabs-hold6.ts $S; run JW $A
cp $V/slabs.ts $S; run JN $A
echo done > /tmp/p674/holdA.done
cp $V/slabs.ts $S; run KO $B
cp $V/slabs-hold6.ts $S; run KW $B
cp $V/slabs.ts $S; run KN $B
cp $V/slabs-hold6.ts $S; cp $V/lava-index-hand.ts $I
echo done > /tmp/p674/hold.done
