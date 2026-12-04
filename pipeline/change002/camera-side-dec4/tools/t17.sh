cd /home/user/workspace/wja
date -u +"START %H:%M:%SZ"
npx vitest run tests/k-quake.test.ts tests/k-shots.test.ts tests/b-camera.test.ts tests/b-finish.test.ts tests/b-finish-breaks.test.ts tests/b-live-shout.test.ts tests/site-finish-film.test.ts tests/b-boss-warm.test.ts tests/k-blast.test.ts tests/k-acting.test.ts tests/k-seat.test.ts tests/k-hands.test.ts tests/k-tube.test.ts tests/b-boss.test.ts tests/b-boss-parts.test.ts tests/b-boss-session.test.ts tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/k-bar.test.ts tests/k-film-path.test.ts tests/k-film-cues.test.ts 2>&1 | tail -40
echo "TEST EXIT ${PIPESTATUS[0]}"
npx tsc --noEmit -p .; echo "TSC EXIT $?"
date -u +"END %H:%M:%SZ"
echo T17 CHAIN DONE
