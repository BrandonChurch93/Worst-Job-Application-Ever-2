#!/bin/bash
# run a probe through the repo's own build config; usage: vr.sh FILE.ts 'JSON'
cd /home/user/workspace/green && cp /tmp/vrun.mjs ./zz-vrun.$$.mjs && node ./zz-vrun.$$.mjs "$1" "$2" 2>&1 | grep -v -e "^ *at " -e "DONE" ; rm -f ./zz-vrun.$$.mjs
