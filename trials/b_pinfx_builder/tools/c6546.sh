#!/bin/bash
for t in cc mend; do cd /home/user/workspace/$t; node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6546 --format hd --columns 1 --keep --name p6546 >../c6546_$t.out 2>&1; echo "$t $(git rev-parse --short HEAD) $? $(date -u +%H:%M:%SZ)"; done; echo "DONE 0"
