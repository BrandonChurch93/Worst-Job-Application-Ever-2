#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8
S=src/arena/lava/slabs.ts; I=src/arena/lava/index.ts; W=src/arena/wounds/index.ts
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in ($2)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json > /tmp/p674/q-$1.log 2>&1; }
A="11616,11640,11660,11668,11670,11678,11690,11704"
B="11615,11616,11686,11706,11726,11770,12420,12894"
cp $V/lava-index.ts $I; cp $V/wounds-index.ts $W
cp $V/slabs.ts $S; run EO $A
cp $V/slabs-early.ts $S; run EW $A
cp $V/slabs.ts $S; run EN $A
echo done > /tmp/p674/earlyA.done
cp $V/slabs.ts $S; run FO $B
cp $V/slabs-early.ts $S; run FW $B
cp $V/slabs.ts $S; run FN $B
cp $V/slabs.ts $S; cp $V/lava-index-hand.ts $I
echo done > /tmp/p674/early.done
