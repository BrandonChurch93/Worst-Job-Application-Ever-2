cd /home/user/workspace/wja
echo "START $(date -u) $(git rev-parse --short=8 HEAD)"
npx vitest run tests/k-quake.test.ts tests/k-shots.test.ts tests/b-camera.test.ts tests/b-finish.test.ts tests/b-finish-breaks.test.ts tests/b-live-shout.test.ts tests/site-finish-film.test.ts tests/b-boss-warm.test.ts tests/k-blast.test.ts tests/k-acting.test.ts tests/k-seat.test.ts tests/k-hands.test.ts tests/k-tube.test.ts tests/b-boss.test.ts tests/b-boss-parts.test.ts tests/b-boss-session.test.ts tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/k-bar.test.ts tests/k-film-path.test.ts tests/k-film-cues.test.ts > /tmp/k1/t23-run.log 2>&1
echo "TEST EXIT $? $(date -u)"
npx tsc --noEmit -p . > /tmp/k1/t23-tsc.log 2>&1; echo "TSC EXIT $? $(date -u)"
echo T23 CHAIN DONE
