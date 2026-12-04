cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ)"
npx vitest run tests/k-quake.test.ts tests/k-shots.test.ts tests/b-camera.test.ts tests/b-finish.test.ts tests/b-finish-breaks.test.ts tests/b-live-shout.test.ts tests/site-finish-film.test.ts tests/b-boss-warm.test.ts 2>&1 | tail -70
echo "TEST EXIT ${PIPESTATUS[0]}"
npx tsc --noEmit -p . 2>&1 | head; echo "TSC EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
