#!/bin/bash
# the two pin mends as two local commits on fed33dfd, gated on my base and on a copy of the tip a4eee659; nothing leaves before the Builder's yes
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/pins.log; P=/home/user/workspace/wja-scratch/c8/fight/out/patches; O=/tmp/fx/pins-out; mkdir -p $O; rm -f $O/*.patch
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l) at $(st)" > $L
[ "$(git rev-parse --short=8 HEAD)" = fed33dfd ] && [ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT fed33dfd CLEAN: stopped" >> $L; exit 1; }
python3 /tmp/fx/pin-rise.py || { echo "pin-rise edit failed" >> $L; exit 1; }
npx tsc --noEmit > /tmp/fx/tsc-pinA.log 2>&1; echo "TSC-PIN-RISE (my base) EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/mine-pinA.log 2>&1; echo "MINE-PIN-RISE (my base, 14 files) EXIT $? at $(st)" >> $L
git add tests/c8s-fight-keys.test.ts && git commit -q -F /tmp/fx/msgA.txt; echo "commit A $(git rev-parse --short=8 HEAD) EXIT $?" >> $L
python3 /tmp/fx/pin-stamps.py || { echo "pin-stamps edit failed" >> $L; exit 1; }
npx tsc --noEmit > /tmp/fx/tsc-pinB.log 2>&1; echo "TSC-PIN-STAMPS (my base) EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/mine-pinB.log 2>&1; echo "MINE-PIN-STAMPS (my base, 14 files) EXIT $? at $(st)" >> $L
git add tests/c8s-fight-stamps.test.ts && git commit -q -F /tmp/fx/msgB.txt; echo "commit B $(git rev-parse --short=8 HEAD) EXIT $?" >> $L
git format-patch -2 -o $O >> $L 2>&1
A=$(ls $O/0001-*.patch); B=$(ls $O/0002-*.patch); TOP=$(git rev-parse --short=8 HEAD)
# on a copy of the tip: toe + rise + pin A (no way (c), no stamps)
git checkout -q --detach refs/scratch/wire-j25; echo "checkout tip: HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
for k in fore-shoe rises; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done; git apply $A; echo "apply pin-rise EXIT $?" >> $L
npx tsc --noEmit > /tmp/fx/tsc-tipA.log 2>&1; echo "TIP-A TSC (a4eee659 + toe, rise, pin-rise) EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/mine-tipA.log 2>&1; echo "TIP-A MINE (a4eee659 + toe, rise, pin-rise; my 13 files) EXIT $? at $(st)" >> $L
git checkout -q -- . ; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
# on a copy of the tip: all four + both pins
for k in fore-shoe throw-of rises answers; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done; git apply $A; echo "apply pin-rise EXIT $?" >> $L; git apply $B; echo "apply pin-stamps EXIT $?" >> $L
npx tsc --noEmit > /tmp/fx/tsc-tipB.log 2>&1; echo "TIP-B TSC (a4eee659 + toe, way (c), rise, stamps, pin-rise, pin-stamps) EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/mine-tipB.log 2>&1; echo "TIP-B MINE (same tree; my 14 files) EXIT $? at $(st)" >> $L
git checkout -q -- . ; rm -f tests/c8s-fight-stamps.test.ts; echo "left over: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l) at $(st)" >> $L
npm run build > /tmp/fx/build-pins.log 2>&1; echo "BUILD ($TOP) EXIT $? at $(st)" >> $L
D=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
if [ "$D" -ge 850 ]; then node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > /tmp/fx/frames-pins.log 2>&1; echo "FRAMES ($TOP) EXIT $? at $(st)" >> $L; else echo "FRAMES NOT RUN: disk $D" >> $L; fi
echo "end: HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l) at $(st)" >> $L
echo "PINS DONE" >> $L
