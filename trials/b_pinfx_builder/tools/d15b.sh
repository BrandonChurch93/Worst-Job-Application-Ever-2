#!/bin/bash
cd /home/user/workspace/d15
node pipeline/change002/pinfx-dbg.mjs --event drain --format hd --columns 1 --keep --frames 6600,6610,6628,6636 --name $1 >../d15b.out 2>&1; echo "DONE $? $(date -u +%H:%M:%SZ)"
