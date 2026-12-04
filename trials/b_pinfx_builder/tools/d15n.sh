#!/bin/bash
# d15n.sh NAME FRAMES LOG : a draft draw on the d17 lens tree with its own log
cd /home/user/workspace/d15
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames $2 --name $1 >../$3.out 2>&1; echo "DONE $? $(date -u +%H:%M:%SZ)"
