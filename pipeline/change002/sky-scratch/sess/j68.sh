cd /tmp/cc_w7
date -u +%H:%M:%S
bash /tmp/sess/t17.sh /tmp/cc_w7 ton2
date -u +%H:%M:%S
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/suite-on.json > /tmp/sess/suite-on.log 2>&1; echo "SUITE ON EXIT $?"
sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/suite-on.log | rg "Test Files|Tests  " | cut -c1-200
date -u +%H:%M:%S
python3 - <<'P'
p='/tmp/cc_w7/src/film-order.json'; s=open(p).read()
a='"decisionWait": {\n    "on": true'; assert s.count(a)==1
open(p,'w').write(s.replace(a,'"decisionWait": {\n    "on": false'))
P
git -C /tmp/p18 archive 7b4c3150 cut | tar -x -C /tmp/cc_w7
npx vitest run --reporter=default --reporter=json --outputFile.json=/tmp/sess/suite-off.json > /tmp/sess/suite-off.log 2>&1; echo "SUITE OFF EXIT $?"
sed 's/\x1b\[[0-9;]*m//g' /tmp/sess/suite-off.log | rg "Test Files|Tests  " | cut -c1-200
date -u +%H:%M:%S
