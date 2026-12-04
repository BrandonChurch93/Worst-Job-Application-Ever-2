cd /tmp/cc_w7
python3 - <<'P'
p='/tmp/cc_w7/src/film-order.json'; s=open(p).read()
a='"decisionWait": {\n    "on": false'; assert s.count(a)==1
open(p,'w').write(s.replace(a,'"decisionWait": {\n    "on": true'))
P
node tools/cut.mjs > /tmp/sess/ton-cutwrite.log 2>&1; echo "CUT WRITE on EXIT $?"
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --holes 8518-8797 > /tmp/sess/on-cap.log 2>&1; echo "CAPTIONS on EXIT $?"; tail -2 /tmp/sess/on-cap.log | cut -c1-240
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --holes 8518-8797 > /tmp/sess/on-cap960.log 2>&1; echo "CAPTIONS 960 on EXIT $?"; tail -2 /tmp/sess/on-cap960.log | cut -c1-240
date -u +%H:%M:%S
npx vitest run tests/film-captions-place.test.ts > /tmp/sess/on-capt.log 2>&1; echo "CAPTIONS TEST on EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/on-capt.log | rg "Test Files|Tests  |FAIL" | cut -c1-200
mkdir -p /tmp/sess/captions-on && cp pipeline/change002/shell-film-captions.json pipeline/change002/shell-film-captions-960x540.json /tmp/sess/captions-on/
du -sm out | tail -1
