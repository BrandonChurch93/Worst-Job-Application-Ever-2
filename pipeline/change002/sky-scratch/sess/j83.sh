cd /tmp/cc_s95
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --no-holes > /tmp/sess/t97-960nh.log 2>&1; echo "960 no-holes list EXIT $?"
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/sess/t97-1920nh.log 2>&1; echo "1920 no-holes list EXIT $?"
rg "^captions|^  frames" /tmp/sess/t97-960nh.log | cut -c1-200
npx vitest run tests/b-shell-screen-words.test.ts > /tmp/sess/t97-sw.log 2>&1; echo "screen words EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/t97-sw.log | rg "Test Files|Tests  |FAIL|AssertionError|Error" | cut -c1-300 | head -20
