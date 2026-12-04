#!/bin/bash
# whose are the small leaves on 6918 (draft): eOn as it is; eS = the stand's sparks off; eE = the clear ball's embers off too
cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/l.cle.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6918"
$D --name eOn >../cle.out 2>&1; echo "eOn $? $(date -u +%H:%M:%SZ)"
sed -i "s/^      for (let c = 0; c < K.clusters; c++) {$/      for (let c = 0; c < 0 * K.clusters; c++) {/" $L; echo "sparks off: $(grep -c '0 \* K.clusters' $L)"
$D --name eS >>../cle.out 2>&1; echo "eS $? $(date -u +%H:%M:%SZ)"
sed -i "s/^    for (let i = 0; i < FIRE.embers; i++) {$/    for (let i = 0; i < (ball === 0 ? 0 : FIRE.embers); i++) {/" $L; echo "embers off: $(grep -c 'ball === 0 ? 0 : FIRE.embers' $L)"
$D --name eE >>../cle.out 2>&1; echo "eE $? $(date -u +%H:%M:%SZ)"
cp ../tmp/l.cle.ts $L; md5sum $L | cut -c1-8; echo "DONE 0"
