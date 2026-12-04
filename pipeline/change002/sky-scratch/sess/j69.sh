cd /tmp/cc_w7
K=/tmp/p18/pipeline/change002
flip() { python3 - "$1" "$2" <<'P'
import sys
p='/tmp/cc_w7/src/film-order.json'; s=open(p).read()
a='"decisionWait": {\n    "on": %s' % sys.argv[1]; assert s.count(a)==1
open(p,'w').write(s.replace(a,'"decisionWait": {\n    "on": %s' % sys.argv[2]))
P
}
npx tsc --noEmit -p . > /tmp/sess/m-tsc.log 2>&1; echo "TSC EXIT $?"
echo "== OFF"
node pipeline/change002/shell-film-captions.mjs --no-holes > /tmp/sess/m-off.log 2>&1; echo "TOOL 1920 OFF EXIT $?"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --no-holes > /tmp/sess/m-off960.log 2>&1; echo "TOOL 960 OFF EXIT $?"
python3 /tmp/sess/cmpl.py $K/shell-film-captions.json pipeline/change002/shell-film-captions.json "OFF 1920 committed against mended tool:"
python3 /tmp/sess/cmpl.py $K/shell-film-captions-960x540.json pipeline/change002/shell-film-captions-960x540.json "OFF 960 committed against mended tool:"
npx vitest run tests/film-captions-place.test.ts > /tmp/sess/m-t-offmade.log 2>&1; echo "TEST place OFF, tool's lists EXIT $?"
cp $K/shell-film-captions.json $K/shell-film-captions-960x540.json pipeline/change002/
npx vitest run tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts > /tmp/sess/m-t-off.log 2>&1; echo "TESTS three OFF, committed lists EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/m-t-off.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
echo "== ON (wait alone, with the turn)"
flip false true
node tools/cut.mjs > /tmp/sess/m-cut.log 2>&1; echo "CUT WRITE ON EXIT $?"
node pipeline/change002/shell-film-captions.mjs --no-holes > /tmp/sess/m-on.log 2>&1; echo "TOOL 1920 ON EXIT $?"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --no-holes > /tmp/sess/m-on960.log 2>&1; echo "TOOL 960 ON EXIT $?"
python3 /tmp/sess/cmpl.py /tmp/sess/captions-on/shell-film-captions.json pipeline/change002/shell-film-captions.json "ON 1920 unmended tool against mended tool:"
python3 /tmp/sess/cmpl.py /tmp/sess/captions-on/shell-film-captions-960x540.json pipeline/change002/shell-film-captions-960x540.json "ON 960 unmended tool against mended tool:"
npx vitest run tests/film-captions-place.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-caption-hole.test.ts > /tmp/sess/m-t-on.log 2>&1; echo "TESTS three ON, tool's lists EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/m-t-on.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
echo "== back to OFF"
flip true false
git -C /tmp/p18 archive 7b4c3150 cut | tar -x -C /tmp/cc_w7
cp $K/shell-film-captions.json $K/shell-film-captions-960x540.json pipeline/change002/
node tools/cut.mjs --check > /tmp/sess/m-cutcheck.log 2>&1; echo "CUT CHECK OFF EXIT $?"; tail -1 /tmp/sess/m-cutcheck.log
date -u +%H:%M:%S
