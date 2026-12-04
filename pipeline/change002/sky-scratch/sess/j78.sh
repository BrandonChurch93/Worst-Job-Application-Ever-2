cd /tmp/cc_h96
date -u +%H:%M:%S
npx tsc --noEmit -p . > /tmp/sess/h96-tsc.log 2>&1; echo "tsc EXIT $?"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8715-8730 --frames --name h96 > /tmp/sess/h96-tool.log 2>&1; echo "tool 960 holes 8715-8730 EXIT $?"; tail -1 /tmp/sess/h96-tool.log | cut -c1-400
date -u +%H:%M:%S
cd /tmp/sess && R=/tmp/cc_h96/ node ordE.mjs zh 8560 8630 > /tmp/sess/h96-frames.log 2>&1; echo "FRAMES 8560 8630 EXIT $?"; rg "^FRAME|^PROBLEMS" /tmp/sess/h96-frames.log | cut -c1-120
date -u +%H:%M:%S
cd /tmp/cc_h96
npx vitest run tests/b-shell-hole-words.test.ts tests/b-shell-caption-hole.test.ts tests/b-shell-boss-low-caption.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts > /tmp/sess/h96-cap.log 2>&1; echo "caption tests EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/h96-cap.log | rg "Test Files|Tests  |FAIL|AssertionError" | cut -c1-220 | head -20
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/h96-suite.json > /tmp/sess/h96-suite.log 2>&1; echo "suite EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/h96-suite.log | rg "Test Files|Tests  " | cut -c1-200
cd /tmp/sess
R=/tmp/cc_h96/ node live.mjs h96 '[{"page":"boss","beat":"boss.slabs","at":0.46,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.35,"camera":"home"},{"page":"boss","beat":"boss.finish","at":1,"camera":"home"},{"page":"boss","camera":"home"},{"page":"boss","beat":"boss.slabs","at":0.2,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.15,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.6,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.85,"camera":"home"}]' > /tmp/sess/h96.log 2>&1; echo "LIVE DRAW head h96 EXIT $?"
python3 cmp8.py h96 b95 | tail -1; echo "CMP EXIT ${PIPESTATUS[0]}"
date -u +%H:%M:%S
