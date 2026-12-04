cd /tmp/cc_s95
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --no-holes > /tmp/sess/t97-960nh.log 2>&1; echo "960 no-holes list EXIT $?"
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/sess/t97-1920nh.log 2>&1; echo "1920 no-holes list EXIT $?"
rg "^captions" /tmp/sess/t97-960nh.log | cut -c1-200
npx tsc --noEmit -p . > /tmp/sess/t97-tsc.log 2>&1; echo "tsc EXIT $?"
npx vitest run tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts > /tmp/sess/t97-cap4.log 2>&1; echo "caption tests EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/t97-cap4.log | rg "Test Files|Tests  |FAIL|AssertionError|Error:" | cut -c1-330 | head -20
