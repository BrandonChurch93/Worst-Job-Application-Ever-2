#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8; H=/tmp/p674/head
python3 -c "import json;json.dump([{'tag':'GT','frame':f,'tier':'draft'} for f in (12229,12300,12338,12350,12360,12370,12380,12390,12404)],open('/tmp/p674/jobs-GT.json','w'))"
cp $H/src_arena_lava_slabs.ts src/arena/lava/slabs.ts; cp $H/src_arena_lava_index.ts src/arena/lava/index.ts; cp $H/src_arena_wounds_index.ts src/arena/wounds/index.ts
nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-GT.json > /tmp/p674/gt.log 2>&1
cp $V/slabs.ts src/arena/lava/slabs.ts; cp $V/lava-index-hand.ts src/arena/lava/index.ts; cp $V/wounds-index.ts src/arena/wounds/index.ts
echo done > /tmp/p674/gt.done
