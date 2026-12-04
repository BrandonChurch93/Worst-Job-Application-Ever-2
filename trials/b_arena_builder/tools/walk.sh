#!/bin/bash
cd /tmp/feet
H=/tmp/p674/head; V=/tmp/p674/v8
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in (12350,12370,12390,12404,12420,12500,12700,12894)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json >/tmp/p674/$1.log 2>&1; }
cp $V/slabs.ts src/arena/lava/slabs.ts; cp $V/lava-index-hand.ts src/arena/lava/index.ts; cp $V/wounds-index.ts src/arena/wounds/index.ts; run HW
cp $H/src_arena_lava_slabs.ts src/arena/lava/slabs.ts; cp $H/src_arena_lava_index.ts src/arena/lava/index.ts; cp $H/src_arena_wounds_index.ts src/arena/wounds/index.ts; run HN
run HM
cp $V/slabs.ts src/arena/lava/slabs.ts; cp $V/lava-index-hand.ts src/arena/lava/index.ts; cp $V/wounds-index.ts src/arena/wounds/index.ts
echo done > /tmp/p674/walk.done
