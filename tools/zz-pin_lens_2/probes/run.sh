#!/bin/sh
cd /home/user/workspace/wjae && npx rolldown /home/user/workspace/wjae/src/scenes/pinball/kit/lens/click.probe.ts --file /home/user/workspace/probe/click.mjs --format esm --platform node > /home/user/workspace/probe/build.log 2>&1 || { tail -20 /home/user/workspace/probe/build.log; exit 1; }
node /home/user/workspace/probe/click.mjs "$@"
