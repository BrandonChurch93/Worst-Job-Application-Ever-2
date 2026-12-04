cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) branch $(git branch --show-current) free $(df --output=avail -m / | tail -1)"
git apply /tmp/k1/j23-wip.patch; echo "C128 APPLY EXIT $?"
echo "dirty [$(git status --short | tr '\n' ' ')] same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
npx tsc --noEmit -p . > /tmp/k1/c128-tsc.log 2>&1; echo "C128 TSC EXIT $? $(date -u)"
npx vitest run tests/c8-wounds-blown.test.ts tests/c8-wounds-heave.test.ts tests/c8-wounds.test.ts tests/c8s-acting.test.ts tests/c8s-arena-lava.test.ts tests/c8s-arena-load.test.ts tests/c8s-boss-kick.test.ts tests/c8s-sky.test.ts tests/k-bar.test.ts tests/k-fight-lens.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts > /tmp/k1/c128-tests.log 2>&1; echo "C128 TESTS EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C128 CHAIN DONE
