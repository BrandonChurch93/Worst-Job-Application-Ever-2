#!/bin/bash
cd /home/user/workspace/d15; C=src/table/pinfx.ts; L=src/table/real/lights/pinfx.ts
D="node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6606,6610"
for v in "w1 1 0.2" "w2 0.15 0.5" "w3 0.15 0.25"; do set -- $v
cp ../patches/round4/src__table__pinfx.ts $C; cp ../patches/round4/src__table__real__lights__pinfx.ts $L
python3 ../tmp/p_sp19.py . $2 $3
$D --name $1 >../d15f.out 2>&1; echo "$1 $? $(date -u +%H:%M:%SZ)"
done
cp ../patches/round4/src__table__pinfx.ts $C; cp ../patches/round4/src__table__real__lights__pinfx.ts $L; echo "DONE 0"
