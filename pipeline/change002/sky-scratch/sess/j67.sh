cd /tmp/cc_w7
rg -n '"on": true' src/film-order.json | head -2
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --no-holes > /tmp/sess/on-cap.log 2>&1; echo "CAPTIONS 1920 no-holes ON EXIT $?"; tail -1 /tmp/sess/on-cap.log | cut -c1-200
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --no-holes > /tmp/sess/on-cap960.log 2>&1; echo "CAPTIONS 960 no-holes ON EXIT $?"; tail -1 /tmp/sess/on-cap960.log | cut -c1-200
date -u +%H:%M:%S
npx vitest run tests/film-captions-place.test.ts > /tmp/sess/on-capt.log 2>&1; echo "CAPTIONS TEST ON EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/on-capt.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
mkdir -p /tmp/sess/captions-on && cp pipeline/change002/shell-film-captions.json pipeline/change002/shell-film-captions-960x540.json /tmp/sess/captions-on/
date -u +%H:%M:%S
