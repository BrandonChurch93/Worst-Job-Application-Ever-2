#!/bin/bash
cd /tmp/feet
V=/tmp/p674/v8
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in (12229,12300,12338,12350,12360,12370,12380,12390,12404)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json >/tmp/p674/$1.log 2>&1; }
cp $V/lava-index-hand.ts src/arena/lava/index.ts; run G1
cp $V/lava-index.ts src/arena/lava/index.ts; run G0
run G2
cp $V/lava-index-hand.ts src/arena/lava/index.ts
echo done > /tmp/p674/hand.done
