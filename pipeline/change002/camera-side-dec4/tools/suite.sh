cd /tmp/k1/clean
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) status lines $(git status --short | grep -v node_modules | wc -l)"
npx vitest run > /tmp/k1/suite-full.log 2>&1; echo "SUITE EXIT $?"
npx tsc --noEmit -p .; echo "SUITE TSC EXIT $?"
echo "END $(date -u +%H:%M:%SZ)"
echo SUITE CHAIN DONE
