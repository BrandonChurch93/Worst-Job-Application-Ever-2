cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c183-tsc.log 2>&1; echo "C183 TSC EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c183-test.log 2>&1; echo "C183 K TESTS EXIT $? $(date -u)"
echo C183 CHAIN DONE
