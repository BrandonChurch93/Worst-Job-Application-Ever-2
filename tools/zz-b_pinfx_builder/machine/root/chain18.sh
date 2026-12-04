#!/bin/bash
cd /home/user/workspace/repo
npx tsc --noEmit; echo "TSC EXIT $?"
npx vitest run tests/pinfx.test.ts 2>&1 | grep -E "^\s*Tests " ; echo "VITEST EXIT ${PIPESTATUS[0]}"
node pipeline/change002/pinball-events.mjs --check 2>&1 | tail -1 | cut -c1-200; echo "EVENTS EXIT ${PIPESTATUS[0]}"
/home/user/workspace/chain7.sh
