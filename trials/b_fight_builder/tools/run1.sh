#!/bin/bash
# $1 = list number, $2 = python expr giving the wanted own frames
cd /home/user/workspace/wja-scratch/c8/fight-wt
N=$1; L=/tmp/fx/o674/run$N.log; P=/home/user/workspace/wja-scratch/c8/fight/out/patches; SW=vacuumCut,seamArrow,fightLong,verifyRest,roundOne,powerUp,beatBorders,decisionWait
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
disk() { df -BM --output=avail,target /home/user/workspace | tail -1 | tr -dc '0-9'; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" > $L
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN: stopped" >> $L; exit 1; }
git checkout -q --detach refs/scratch/wire-j25; echo "checkout tip: HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
for k in fore-shoe throw-of rises answers; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done; git apply $P/0001-*RE-PIN*.patch; echo "apply pin-rise EXIT $?" >> $L; git apply $P/0002-*.patch; echo "apply pin-stamps EXIT $?" >> $L
if [ -n "$TRIAL" ]; then git apply "$TRIAL"; echo "apply trial $(md5sum "$TRIAL" | cut -c1-8) EXIT $?" >> $L; fi
python3 /tmp/fx/sw.py $SW; echo "switches EXIT $?" >> $L
cp /tmp/fx/o674/map.test.ts tests/zz-map.test.ts; npx vitest run tests/zz-map.test.ts > /tmp/fx/o674/map.log 2>&1; echo "map probe EXIT $? at $(st)" >> $L; rm -f tests/zz-map.test.ts
python3 - "$2" > /tmp/fxB/l$N.json 2>>$L <<'PY'
import json,sys
d=json.load(open('/tmp/fx/o674/map.json')); want=eval(sys.argv[1]); out=[]
for w in want:
    best=min(d['rows'], key=lambda r: abs(r[3]-w))
    out.append([best[0],'film','o674'])
print(json.dumps(out))
PY
echo "list EXIT $? $(cut -c1-200 /tmp/fxB/l$N.json)" >> $L
cp /home/user/workspace/wja-scratch/c8/fight-join2/pipeline/change002/fight-look.mjs pipeline/change002/zz-look.mjs
if [ "$MAPONLY" = 1 ]; then echo "map only, no draw" >> $L; elif [ "$(disk)" -lt 850 ]; then echo "disk $(disk)M under 850: STOPPED before the draw" >> $L; else
  echo "choreo $(md5sum src/boss/fight/choreo.ts | cut -c1-32) draw starts $(st)" >> $L
  node pipeline/change002/zz-look.mjs --out /tmp/fxB/t$N --list /tmp/fxB/l$N.json --tier draft --format preview > /tmp/fxB/t$N.log 2>&1; echo "LOOK EXIT $?" >> /tmp/fxB/t$N.log
  echo "drawn $(st): $(tail -1 /tmp/fxB/t$N.log), disk $(disk)M" >> $L
fi
rm -f pipeline/change002/zz-look.mjs tests/c8s-fight-stamps.test.ts; git checkout -q -- . ; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" >> $L
echo "RUN DONE $(st)" >> $L
