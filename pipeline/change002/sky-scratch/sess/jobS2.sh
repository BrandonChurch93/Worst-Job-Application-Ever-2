cd /tmp/p18 && git apply /home/user/workspace/arrow-smoke-day-colour.patch || exit 2
cd /tmp/sess
R=/tmp/p18/ FORMAT=preview node kf5.mjs zr3 9562 7279 > /tmp/sess/jobT.log 2>&1 || echo "render failed"
rg "^FRAME|PROBLEM" /tmp/sess/jobT.log | cut -c1-200
cd /tmp/p18 && git checkout -- src || exit 4
git status --short | wc -l
