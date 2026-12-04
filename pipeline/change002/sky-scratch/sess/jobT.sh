cd /tmp/sess
for p in $PATCHES; do python3 /tmp/sess/$p /tmp/p18 || exit 2; done; [ -n "$WAYS" ] && export WAYS
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ FORMAT=${FORMAT:-hd} node kf4.mjs $TAG $FRAMES > /tmp/sess/jobT.log 2>&1 || echo "render failed"
rg "^FRAME|PROBLEM|^DBG" /tmp/sess/jobT.log | cut -c1-${CUT:-300}
cd /tmp/p18 && git checkout -- src || exit 4
git status --short | wc -l
