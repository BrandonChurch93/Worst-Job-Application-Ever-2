#!/bin/bash
# the two red tests on a clean copy of a4eee659 + my four patches, in my own worktree, then back to fed33dfd
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/tipcheck.log; P=/home/user/workspace/wja-scratch/c8/fight/out/patches
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "start HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l) at $(st)" > $L
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN: stopped" >> $L; exit 1; }
cp /tmp/fx/pq.test.ts tests/zz-pq.test.ts; OUTP=/tmp/fx/pq-base.json npx vitest run tests/zz-pq.test.ts > /tmp/fx/pq-base.log 2>&1; echo "probe on fed33dfd EXIT $? at $(st)" >> $L; rm -f tests/zz-pq.test.ts
git checkout -q --detach refs/scratch/wire-j25; echo "checkout a4eee659 EXIT $?, HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
for k in fore-shoe throw-of rises answers; do git apply $P/0001-*$k*.patch; echo "apply $k EXIT $?" >> $L; done
echo "status after the four: $(git status --porcelain | tr '\n' ';')" >> $L
npx vitest run tests/c8s-fight-keys.test.ts tests/c8s-fight-stamps.test.ts > /tmp/fx/tip-two.log 2>&1; echo "TIP-TWO (a4eee659 + toe, way (c), rise, stamps; keys and stamps files) EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/tip-mine.log 2>&1; echo "TIP-MINE (same tree, my 14 files) EXIT $? at $(st)" >> $L
cp /tmp/fx/pq.test.ts tests/zz-pq.test.ts; OUTP=/tmp/fx/pq-tip.json npx vitest run tests/zz-pq.test.ts > /tmp/fx/pq-tip.log 2>&1; echo "probe on the tip copy EXIT $? at $(st)" >> $L; rm -f tests/zz-pq.test.ts
git checkout -q -- . ; rm -f tests/c8s-fight-stamps.test.ts; echo "left over before going back: $(git status --porcelain | tr '\n' ';')" >> $L
git checkout -q agent/c8s-fight; echo "back: HEAD $(git rev-parse --short=8 HEAD), branch $(git rev-parse --abbrev-ref HEAD), status lines $(git status --porcelain | wc -l) at $(st)" >> $L
echo "TIPCHECK DONE" >> $L
