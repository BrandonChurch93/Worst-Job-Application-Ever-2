#!/bin/sh
# the probe on the scratch tree `base` (the builder's take, never pushed): my lens files copied in first
cp /home/user/workspace/wjae/src/scenes/pinball/kit/lens/click.ts /home/user/workspace/wjae/src/scenes/pinball/kit/lens/click.probe.ts /home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover.ts /home/user/workspace/base/src/scenes/pinball/kit/lens/
cd /home/user/workspace/base && npx rolldown /home/user/workspace/base/src/scenes/pinball/kit/lens/click.probe.ts --file /home/user/workspace/probe/clickb.mjs --format esm --platform node > /home/user/workspace/probe/buildb.log 2>&1 || { tail -20 /home/user/workspace/probe/buildb.log; exit 1; }
node /home/user/workspace/probe/clickb.mjs "$@"
