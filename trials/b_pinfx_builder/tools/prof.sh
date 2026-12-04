#!/bin/bash
# prof.sh FRAMES SKIPS [extra args] : timing on mend, log prof.out
cd /home/user/workspace/mend
node pipeline/change002/pinfx-prof.mjs --frames $1 --skips "$2" ${@:3} >../prof.out 2>&1; echo "DONE $? $(date -u +%H:%M:%SZ)"
