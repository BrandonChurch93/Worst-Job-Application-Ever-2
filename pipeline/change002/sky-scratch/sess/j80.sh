cd /tmp/cc_s95
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810 > /tmp/sess/s96-960.log 2>&1; echo "960 list EXIT $?"; tail -1 /tmp/sess/s96-960.log | cut -c1-400
date -u +%H:%M:%S
npx tsc --noEmit -p . > /tmp/sess/s96-tsc.log 2>&1; echo "tsc EXIT $?"
node tools/cut.mjs --check > /tmp/sess/s96-cutcheck.log 2>&1; echo "cut check EXIT $?"; tail -1 /tmp/sess/s96-cutcheck.log | cut -c1-200
npx vitest run tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts > /tmp/sess/s96-cap.log 2>&1; echo "caption tests EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-cap.log | rg "Test Files|Tests  |FAIL|AssertionError" | cut -c1-220 | head -20
date -u +%H:%M:%S
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/s96-suite.json > /tmp/sess/s96-suite.log 2>&1; echo "suite EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/s96-suite.log | rg "Test Files|Tests  " | cut -c1-200
date -u +%H:%M:%S
mkdir -p /tmp/sess/K
cd /tmp/sess
R=/tmp/p18/ node live.mjs b95 '[{"page":"boss","beat":"boss.slabs","at":0.46,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.35,"camera":"home"},{"page":"boss","beat":"boss.finish","at":1,"camera":"home"},{"page":"boss","camera":"home"},{"page":"boss","beat":"boss.slabs","at":0.2,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.15,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.6,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.85,"camera":"home"}]' > /tmp/sess/b95.log 2>&1; echo "LIVE DRAW base EXIT $?"
R=/tmp/cc_s95/ node live.mjs h95 '[{"page":"boss","beat":"boss.slabs","at":0.46,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.35,"camera":"home"},{"page":"boss","beat":"boss.finish","at":1,"camera":"home"},{"page":"boss","camera":"home"},{"page":"boss","beat":"boss.slabs","at":0.2,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.15,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.6,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.85,"camera":"home"}]' > /tmp/sess/h95.log 2>&1; echo "LIVE DRAW head EXIT $?"
python3 cmp8.py h95 b95 | tail -1; echo "CMP EXIT ${PIPESTATUS[0]}"
date -u +%H:%M:%S
