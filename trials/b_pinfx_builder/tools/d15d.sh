#!/bin/bash
cd /home/user/workspace/d15
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6606,6607,6608,6609,6610,6611,6612,6613,6628,6636 --name t6 >../d15d.out 2>&1; echo "drawn $? $(date -u +%H:%M:%SZ)"
cp ../tmp/consts.d15.t5.ts src/table/pinfx.ts; echo "DONE 0"
