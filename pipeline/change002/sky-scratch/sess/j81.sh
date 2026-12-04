cd /tmp/cc_s95
cp pipeline/change002/shell-film-captions.json /tmp/sess/s96-kept1920-committed.json
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/sess/s96-1920nh.log 2>&1; echo "1920 no-holes list EXIT $?"; tail -1 /tmp/sess/s96-1920nh.log | cut -c1-300
npx tsc --noEmit -p . > /tmp/sess/s96-tsc2.log 2>&1; echo "tsc EXIT $?"
npx vitest run tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts > /tmp/sess/s96-cap2.log 2>&1; echo "caption tests (1920 list made with no holes pass) EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-cap2.log | rg "Test Files|Tests  |FAIL|AssertionError" | cut -c1-260 | head -20
cp pipeline/change002/shell-film-captions.json /tmp/sess/s96-kept1920-noholes.json
cp /tmp/sess/s96-kept1920-committed.json pipeline/change002/shell-film-captions.json
npx vitest run tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts > /tmp/sess/s96-cap3.log 2>&1; echo "caption tests (1920 list as committed) EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-cap3.log | rg "Test Files|Tests  |FAIL|AssertionError" | cut -c1-260 | head -20
date -u +%H:%M:%S
