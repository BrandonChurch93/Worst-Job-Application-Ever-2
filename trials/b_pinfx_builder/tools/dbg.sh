#!/bin/bash
# dbg.sh TREE NAME FRAMES LOG [extra args]: a draw on TREE, out to LOG.out, prints DONE
cd /home/user/workspace/$1
node pipeline/change002/pinfx-dbg.mjs --event drain --columns 1 --keep --frames $3 --name $2 ${@:5} >../$4.out 2>&1; echo "DONE $? $(date -u +%H:%M:%SZ)"
