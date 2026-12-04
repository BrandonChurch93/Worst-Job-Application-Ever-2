cd /tmp/p18 && git apply /home/user/workspace/arrow-smoke-day-colour.patch || exit 2
npx tsc --noEmit -p . ; echo "EXIT tsc $?"
cd /tmp/sess
R=/tmp/p18/ FORMAT=preview node kf5.mjs zr1 8400 7279 9562 > /tmp/sess/jobT.log 2>&1 || echo "render failed"
R=/tmp/p18/ FORMAT=preview node kf5.mjs zr2 7279 8400 9562 >> /tmp/sess/jobT.log 2>&1 || echo "render failed"
rg "^FRAME|PROBLEM" /tmp/sess/jobT.log | cut -c1-200
cd /tmp/p18 && git checkout -- src || exit 4
git status --short | wc -l
