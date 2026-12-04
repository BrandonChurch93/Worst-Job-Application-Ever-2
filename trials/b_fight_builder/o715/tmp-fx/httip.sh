#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/httip.log; P=/home/user/workspace/wja-scratch/c8/fight/out/patches; SW=vacuumCut,seamArrow,fightLong,verifyRest,roundOne,powerUp,beatBorders,decisionWait
ST=$P/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l) at $(st)" > $L
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN: stopped" >> $L; exit 1; }
git checkout -q --detach refs/scratch/wire-j25; echo "checkout tip: HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
run() { cp /tmp/fx/ht.test.ts tests/zz-ht.test.ts; OUTP=/tmp/fx/ht-$1.json npx vitest run tests/zz-ht.test.ts > /tmp/fx/ht-$1.log 2>&1; echo "probe $1 EXIT $? at $(st)" >> $L; rm -f tests/zz-ht.test.ts; }
for k in fore-shoe throw-of rises answers; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done; git apply $P/0001-*RE-PIN*.patch; echo "apply pin-rise EXIT $?" >> $L; git apply $P/0002-*.patch; echo "apply pin-stamps EXIT $?" >> $L
python3 /tmp/fx/sw.py $SW; run on
git apply -R --include=src/boss/fight/choreo.ts $ST; echo "stamps OFF apply EXIT $?" >> $L; run off
rm -f tests/c8s-fight-stamps.test.ts; git checkout -q -- . ; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l) at $(st)" >> $L
echo "PPTIP DONE" >> $L
