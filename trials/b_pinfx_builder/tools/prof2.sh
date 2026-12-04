#!/bin/bash
# prof2.sh TREE FRAMES LOG : timing on TREE with the scratch timing script, out LOG.out
cd /home/user/workspace/$1
cp /home/user/workspace/tmp/prof.mjs pipeline/change002/pinfx-prof.mjs
node pipeline/change002/pinfx-prof.mjs --frames $2 --skips "none" >../$3.out 2>&1; echo "DONE $? $(date -u +%H:%M:%SZ)"
rm -f pipeline/change002/pinfx-prof.mjs
