cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
npx vitest run > /tmp/k1/c165-test.log 2>&1; echo "C165 TEST EXIT $? $(date -u)"
npx tsc --noEmit -p . > /tmp/k1/c165-tsc.log 2>&1; echo "C165 TSC EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
echo C165 CHAIN DONE
