cd /tmp/cc_w7
node pipeline/change002/shell-film-captions.mjs --holes 8518-8797 > /tmp/sess/on-cap.log 2>&1; echo "CAPTIONS on EXIT $?"; tail -3 /tmp/sess/on-cap.log | cut -c1-240
node pipeline/change002/shell-film-captions.mjs --size 960x540 --holes 8518-8797 > /tmp/sess/on-cap960.log 2>&1; echo "CAPTIONS 960 on EXIT $?"; tail -3 /tmp/sess/on-cap960.log | cut -c1-240
npx vitest run tests/film-captions-place.test.ts > /tmp/sess/on-capt.log 2>&1; echo "CAPTIONS TEST on EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/on-capt.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
du -sm out 2>/dev/null | tail -1
