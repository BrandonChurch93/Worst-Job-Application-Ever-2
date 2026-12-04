bash /tmp/k1/scrm.sh 8700,8740,8760,8780,8800,8820,8840,8850,8856,8862,8868 /tmp/k1/e5
cd /home/user/workspace/wja; npx vitest run tests/k-quake.test.ts 2>&1 | tail -6; echo "TEST EXIT ${PIPESTATUS[0]}"
npx tsc --noEmit -p .; echo "TSC EXIT $?"
echo ALL DONE
