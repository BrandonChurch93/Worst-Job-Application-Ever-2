cd /tmp/cc_s95
npx tsc --noEmit -p . > /tmp/sess/s96-tsc3.log 2>&1; echo "tsc EXIT $?"
node tools/cut.mjs --check > /tmp/sess/s96-cutcheck3.log 2>&1; echo "cut check EXIT $?"; tail -1 /tmp/sess/s96-cutcheck3.log | cut -c1-200
npx vitest run tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts > /tmp/sess/s96-cap4.log 2>&1; echo "caption tests EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-cap4.log | rg "Test Files|Tests  |FAIL|AssertionError" | cut -c1-260 | head -20
date -u +%H:%M:%S
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/s96-suite4.json > /tmp/sess/s96-suite4.log 2>&1; echo "suite EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-suite4.log | rg "Test Files|Tests  " | cut -c1-200
date -u +%H:%M:%S
