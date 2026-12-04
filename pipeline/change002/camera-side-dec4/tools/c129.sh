cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD)"
git apply -R /tmp/k1/j23-wip.patch; echo "C129 UNAPPLY EXIT $? dirty [$(git status --short | tr '\n' ' ')]"
npx vitest run tests/c8-wounds-blown.test.ts tests/c8-wounds-heave.test.ts tests/c8-wounds.test.ts tests/c8s-acting.test.ts tests/c8s-arena-lava.test.ts tests/c8s-arena-load.test.ts tests/c8s-boss-kick.test.ts tests/c8s-sky.test.ts tests/k-bar.test.ts tests/k-fight-lens.test.ts tests/k-fight-shots.test.ts tests/k-film-path.test.ts > /tmp/k1/c129-tests.log 2>&1; echo "C129 BASE TESTS EXIT $? $(date -u)"
git apply /tmp/k1/j23-wip.patch; echo "C129 APPLY EXIT $? same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo C129 CHAIN DONE
