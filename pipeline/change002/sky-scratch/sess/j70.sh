cd /tmp/cc_tool
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --no-holes > /tmp/sess/c-off.log 2>&1; echo "CLEAN TOOL 1920 EXIT $?"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --no-holes > /tmp/sess/c-off960.log 2>&1; echo "CLEAN TOOL 960 EXIT $?"
git -C /tmp/p18 show 91e79041:pipeline/change002/shell-film-captions.json > /tmp/sess/k1920.json
git -C /tmp/p18 show 91e79041:pipeline/change002/shell-film-captions-960x540.json > /tmp/sess/k960.json
python3 /tmp/sess/cmpl.py /tmp/sess/k1920.json pipeline/change002/shell-film-captions.json "CLEAN 1920 committed against tool:"
python3 /tmp/sess/cmpl.py /tmp/sess/k960.json pipeline/change002/shell-film-captions-960x540.json "CLEAN 960 committed against tool:"
cp /tmp/sess/k1920.json pipeline/change002/shell-film-captions.json; cp /tmp/sess/k960.json pipeline/change002/shell-film-captions-960x540.json
npx vitest run tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts > /tmp/sess/c-t.log 2>&1; echo "CLEAN TESTS three EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/c-t.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8518-8797 > /tmp/sess/c-holes960.log 2>&1; echo "CLEAN TOOL 960 holes draft web EXIT $?"; tail -1 /tmp/sess/c-holes960.log | cut -c1-300
cmp /tmp/sess/k960.json pipeline/change002/shell-film-captions-960x540.json && echo "960 list with holes: byte for byte the committed file"
python3 /tmp/sess/cmpl.py /tmp/sess/k960.json pipeline/change002/shell-film-captions-960x540.json "CLEAN 960 with holes, committed against tool:"
date -u +%H:%M:%S
