cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
npx tsc --noEmit -p . > /tmp/k1/c174-tsc.log 2>&1; echo "C174 TSC CHANGE EXIT $?"
npx vitest run tests/k-*.test.ts tests/c8-wounds*.test.ts > /tmp/k1/c174-change.log 2>&1; echo "C174 CHANGE TEST EXIT $? $(date -u)"
cd /home/user/workspace/wja
echo "BASE $(git rev-parse --short=8 HEAD) dirty [$(git status --short | grep -v '^??' | tr '\n' ' ')]"
npx vitest run tests/k-*.test.ts tests/c8-wounds*.test.ts > /tmp/k1/c174-base.log 2>&1; echo "C174 BASE TEST EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ)"
echo C174 CHAIN DONE
