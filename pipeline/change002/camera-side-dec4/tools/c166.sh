cd /tmp/k1/wfl
git checkout -- src/boss/film/shots.ts
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx vitest run tests/b-boss-warm.test.ts  tests/b-video.test.ts  tests/c8-wounds-furrow.test.ts  tests/c8-wounds-letters.test.ts  tests/c8s-acting.test.ts  tests/c8s-boss-away.test.ts  tests/c8s-boss-blows.test.ts  tests/c8s-boss-bolt.test.ts  tests/c8s-boss-kick.test.ts  tests/c8s-boss-pin.test.ts  tests/c8s-boss-stab.test.ts  tests/c8s-boss-swipe.test.ts  tests/c8s-sky.test.ts  tests/c8s-wire.test.ts  tests/config.test.ts  tests/k-fight-lens.test.ts  tests/k-film-cues.test.ts  tests/k-shots.test.ts   > /tmp/k1/c166-base.log 2>&1; echo "C166 BASE TEST EXIT $? $(date -u)"
cp /tmp/k1/wfl-shots-commit.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/wfl-shots-commit.ts; echo "C166 SHOTS BACK EXIT $?"
npx vitest run tests/b-boss-warm.test.ts  tests/b-video.test.ts  tests/c8-wounds-furrow.test.ts  tests/c8-wounds-letters.test.ts  tests/c8s-acting.test.ts  tests/c8s-boss-away.test.ts  tests/c8s-boss-blows.test.ts  tests/c8s-boss-bolt.test.ts  tests/c8s-boss-kick.test.ts  tests/c8s-boss-pin.test.ts  tests/c8s-boss-stab.test.ts  tests/c8s-boss-swipe.test.ts  tests/c8s-sky.test.ts  tests/c8s-wire.test.ts  tests/config.test.ts  tests/k-fight-lens.test.ts  tests/k-film-cues.test.ts  tests/k-shots.test.ts   > /tmp/k1/c166-mine.log 2>&1; echo "C166 MINE TEST EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
echo C166 CHAIN DONE
