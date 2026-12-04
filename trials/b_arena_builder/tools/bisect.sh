#!/bin/bash
# order 674: the walk's 2 pixels. W all mine, N none, M none again, S slabs+wounds mine, T slabs mine only. Fresh process each, film order, run-up frame 0.
cd /tmp/feet
H=/tmp/p674/head; V=/tmp/p674/v8
put() { # slabs index wounds: m or h
  [ $1 = m ] && cp $V/slabs.ts src/arena/lava/slabs.ts || cp $H/src_arena_lava_slabs.ts src/arena/lava/slabs.ts
  [ $2 = m ] && cp $V/lava-index.ts src/arena/lava/index.ts || cp $H/src_arena_lava_index.ts src/arena/lava/index.ts
  [ $3 = m ] && cp $V/wounds-index.ts src/arena/wounds/index.ts || cp $H/src_arena_wounds_index.ts src/arena/wounds/index.ts
}
run() { python3 -c "import json;json.dump([{'tag':'$1','frame':f,'tier':'draft'} for f in (12420,12500)],open('/tmp/p674/jobs-$1.json','w'))"; nice -n 19 node /tmp/probe/list3.mjs /tmp/p674/jobs-$1.json >/tmp/p674/$1.log 2>&1; }
put m m m; run BW
put h h h; run BN
put h h h; run BM
put m h m; run BS
put m h h; run BT
put m m m
echo done > /tmp/p674/bisect.done
