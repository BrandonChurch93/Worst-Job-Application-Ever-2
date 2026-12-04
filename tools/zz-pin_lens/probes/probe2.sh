#!/bin/sh
cd /tmp/wj2 && npx rolldown /tmp/probe2.ts --file /tmp/probe2.mjs --format esm --platform node >/tmp/probe2.build.log 2>&1 || { tail -20 /tmp/probe2.build.log; exit 1; }
node /tmp/probe2.mjs "$@"
