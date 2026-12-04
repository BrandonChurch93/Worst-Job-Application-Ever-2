#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/tippair.log; P=/home/user/workspace/wja-scratch/c8/fight/out/patches; SW=vacuumCut,seamArrow,fightLong,verifyRest,roundOne,powerUp,beatBorders,decisionWait
ST=$P/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
disk() { df -BM --output=avail,target /home/user/workspace | tail -1 | tr -dc '0-9'; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" > $L
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN: stopped" >> $L; exit 1; }
git checkout -q --detach refs/scratch/wire-j25; echo "checkout tip: HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
for k in fore-shoe throw-of rises answers; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done; git apply $P/0001-*RE-PIN*.patch; echo "apply pin-rise EXIT $?" >> $L; git apply $P/0002-*.patch; echo "apply pin-stamps EXIT $?" >> $L
python3 /tmp/fx/sw.py $SW; echo "switches EXIT $?" >> $L
cp /home/user/workspace/wja-scratch/c8/fight-join2/pipeline/change002/fight-look.mjs pipeline/change002/zz-look.mjs
draw() { # $1 tag, $2 list no
  if [ "$(disk)" -lt 850 ]; then echo "disk $(disk)M under 850: STOPPED before $1" >> $L; return 1; fi
  echo "$1 choreo $(md5sum src/boss/fight/choreo.ts | cut -c1-32) draw starts $(st)" >> $L
  node pipeline/change002/zz-look.mjs --out /tmp/fxB/t$2 --list /tmp/fxB/l$2.json --tier draft --format preview > /tmp/fxB/t$2.log 2>&1; echo "LOOK EXIT $?" >> /tmp/fxB/t$2.log
  echo "$1 drawn $(st): $(tail -1 /tmp/fxB/t$2.log), disk $(disk)M" >> $L
}
draw on 140
git apply -R --include=src/boss/fight/choreo.ts $ST; echo "stamps OFF apply EXIT $?" >> $L
draw off 141
rm -f pipeline/change002/zz-look.mjs tests/c8s-fight-stamps.test.ts; git checkout -q -- . ; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" >> $L
echo "TIPPAIR DONE $(st)" >> $L
