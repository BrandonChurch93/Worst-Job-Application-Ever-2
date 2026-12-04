cd /home/user/workspace/wja
date -u +"START %H:%M:%SZ"
npx vitest run tests/k-shots.test.ts tests/b-camera.test.ts tests/site-finish-film.test.ts tests/k-quake.test.ts 2>&1 | tail -6
echo "TEST EXIT ${PIPESTATUS[0]}"
npx tsc --noEmit -p .; echo "TSC EXIT $?"
date -u +"END %H:%M:%SZ"
echo CHAIN DONE
