CAP="tests/b-shell-row-lane.test.ts tests/g13-caption-place.test.ts tests/b-shell-shout-row.test.ts tests/g13-site-film-caption.test.ts tests/b-shell-boss-low-caption.test.ts tests/b-shell-screen-words.test.ts tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts tests/content.test.ts tests/b-shell-hole-words.test.ts"
cd /tmp/cc_j97
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/sess/t106-j-1920.log 2>&1; echo "tonight 1920 list EXIT $?"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 7864-8169 > /tmp/sess/t106-j-holes.log 2>&1; echo "tonight 960 holes list (a4eee659 + overlay + piece + rule) EXIT $?"; tail -1 /tmp/sess/t106-j-holes.log | cut -c1-400
mkdir -p /tmp/sess/h96/after; cp out/work/captions-960x540/017-*hole-78*.png /tmp/sess/h96/after/; cp pipeline/change002/shell-film-captions-960x540.json /tmp/sess/h96/after/list.json
npx vitest run $CAP > /tmp/sess/t106-j-cap.log 2>&1; echo "tonight eleven caption files EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/t106-j-cap.log | rg "^ FAIL|Test Files|Tests  " | cut -c1-220
date -u +%H:%M:%S
cd /tmp/cc_s95
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8516-8810 > /tmp/sess/t106-960.log 2>&1; echo "960 list EXIT $?"; tail -1 /tmp/sess/t106-960.log | cut -c1-400
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --no-holes > /tmp/sess/t106-1920.log 2>&1; echo "1920 list EXIT $?"; tail -1 /tmp/sess/t106-1920.log | cut -c1-400
date -u +%H:%M:%S
npx tsc --noEmit -p . > /tmp/sess/t106-tsc.log 2>&1; echo "tsc EXIT $?"
node tools/cut.mjs --check > /tmp/sess/t106-cutcheck.log 2>&1; echo "cut check EXIT $?"; tail -1 /tmp/sess/t106-cutcheck.log | cut -c1-200
npx vitest run $CAP > /tmp/sess/t106-cap.log 2>&1; echo "eleven caption files EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/t106-cap.log | rg "^ FAIL|Test Files|Tests  " | cut -c1-220
date -u +%H:%M:%S
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/t106-suite.json > /tmp/sess/t106-suite.log 2>&1; echo "suite EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/t106-suite.log | rg "Test Files|Tests  " | cut -c1-200
date -u +%H:%M:%S
cd /tmp/sess
R=/tmp/cc_s95/ node live.mjs h106 '[{"page":"boss","beat":"boss.slabs","at":0.46,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.35,"camera":"home"},{"page":"boss","beat":"boss.finish","at":1,"camera":"home"},{"page":"boss","camera":"home"},{"page":"boss","beat":"boss.slabs","at":0.2,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.15,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.6,"camera":"home"},{"page":"boss","beat":"boss.finish","at":0.85,"camera":"home"}]' > /tmp/sess/h106.log 2>&1; echo "LIVE DRAW head EXIT $?"
python3 cmp8.py h106 b95 | tail -1; echo "CMP EXIT ${PIPESTATUS[0]}"
date -u +%H:%M:%S
