#!/bin/bash
# $1 = list number, $2 = python expr giving the wanted own frames; env BOSS, TRIAL = patches to apply (optional)
cd /home/user/workspace/wja-scratch/c8/fight-wt
N=$1; L=/tmp/fx/o674/run$N.log; OV=/home/user/.perplexity/attachments/e4257295617342e69626a5356730932f/seven-wait-email-tempo.json
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
disk() { df -BM --output=avail,target /home/user/workspace | tail -1 | tr -dc '0-9'; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" > $L
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN: stopped" >> $L; exit 1; }
git checkout -q --detach thursday-bd814772; echo "checkout Thursday: HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
cp $OV src/film-order.json; echo "overlay $(md5sum src/film-order.json | cut -c1-8) EXIT $?" >> $L
if [ -n "$BOSS" ]; then git apply "$BOSS"; echo "apply boss trial $(md5sum "$BOSS" | cut -c1-8) EXIT $?" >> $L; fi
if [ -n "$TRIAL" ]; then git apply "$TRIAL"; echo "apply my trial $(md5sum "$TRIAL" | cut -c1-8) EXIT $?" >> $L; fi
cp /tmp/fx/o674/map2.test.ts tests/zz-map.test.ts; OUTP=/tmp/fx/o674/map-thu.json npx vitest run tests/zz-map.test.ts > /tmp/fx/o674/map-thu.log 2>&1; echo "map probe EXIT $? at $(st)" >> $L; rm -f tests/zz-map.test.ts
python3 - "$2" > /tmp/fxB/l$N.json 2>>$L <<'PY'
import json,sys
d=json.load(open('/tmp/fx/o674/map-thu.json')); want=eval(sys.argv[1]); out=[]
for w in want:
    best=min(d['rows'], key=lambda r: abs(r[3]-w))
    out.append([best[0],'film','o674'])
print(json.dumps(out))
PY
echo "list EXIT $? $(cut -c1-120 /tmp/fxB/l$N.json)" >> $L
cp /home/user/workspace/wja-scratch/c8/fight-join2/pipeline/change002/fight-look.mjs pipeline/change002/zz-look.mjs
if [ "$MAPONLY" = 1 ]; then echo "map only, no draw" >> $L; elif [ "$(disk)" -lt 850 ]; then echo "disk $(disk)M under 850: STOPPED before the draw" >> $L; else
  echo "choreo $(md5sum src/boss/fight/choreo.ts | cut -c1-32) draw starts $(st)" >> $L
  node pipeline/change002/zz-look.mjs --out /tmp/fxB/t$N --list /tmp/fxB/l$N.json --tier draft --format preview > /tmp/fxB/t$N.log 2>&1; echo "LOOK EXIT $?" >> /tmp/fxB/t$N.log
  echo "drawn $(st): $(tail -1 /tmp/fxB/t$N.log), disk $(disk)M" >> $L
fi
rm -f pipeline/change002/zz-look.mjs; git checkout -q -- . ; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l), disk $(disk)M at $(st)" >> $L
echo "RUN DONE $(st)" >> $L
