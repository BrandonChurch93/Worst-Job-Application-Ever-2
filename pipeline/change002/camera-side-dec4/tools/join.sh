cd /tmp/joinwt
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
npx tsc --noEmit -p . 2>&1 | head; echo "TSC EXIT ${PIPESTATUS[0]}"
npx vitest run tests/k-quake.test.ts tests/k-shots.test.ts tests/b-camera.test.ts tests/b-finish.test.ts tests/b-finish-breaks.test.ts tests/b-live-shout.test.ts tests/site-finish-film.test.ts tests/b-boss-warm.test.ts 2>&1 | grep -E "FAIL|Assert|Test Files|Tests " | head -30
echo "EIGHT EXIT ${PIPESTATUS[0]}"
npx vitest run tests/b-finish.test.ts 2>&1 | grep -E "FAIL|Assert|Test Files|Tests " | head; echo "BFINISH EXIT ${PIPESTATUS[0]}"
npx vitest run tests/b-camera.test.ts 2>&1 | grep -E "FAIL|Assert|Test Files|Tests " | head; echo "BCAMERA EXIT ${PIPESTATUS[0]}"
npx vitest run tests/k-acting.test.ts 2>&1 | grep -E "FAIL|Assert|Test Files|Tests " | head; echo "KACTING EXIT ${PIPESTATUS[0]}"
npx vitest run tests/k-seat.test.ts 2>&1 | grep -E "FAIL|Assert|Test Files|Tests " | head; echo "KSEAT EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
