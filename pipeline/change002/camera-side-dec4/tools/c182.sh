cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c182-tsc.log 2>&1; echo "C182 BASE TSC EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c182-test.log 2>&1; echo "C182 BASE K TESTS EXIT $? $(date -u)"
echo C182 CHAIN DONE
