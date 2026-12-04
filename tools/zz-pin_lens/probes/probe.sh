#!/bin/sh
cd /home/user/workspace/wjae && npx rolldown /tmp/probe.ts --file /tmp/probe.mjs --format esm --platform node >/tmp/probe.build.log 2>&1 || { tail -20 /tmp/probe.build.log; exit 1; }
node /tmp/probe.mjs "$@"
