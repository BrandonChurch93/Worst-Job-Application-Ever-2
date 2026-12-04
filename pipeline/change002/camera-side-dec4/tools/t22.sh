cd /home/user/workspace/wja
npx tsc --noEmit -p . > /tmp/k1/t22-tsc.log 2>&1; echo "TSC EXIT $? $(date -u)"
npx vitest run tests/k-fight-lens.test.ts > /tmp/k1/t22-test.log 2>&1; echo "AFTER EXIT $? $(date -u)"
echo T22 DONE
