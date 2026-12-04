cd /tmp/sess
for p in $PATCHES; do python3 /tmp/sess/$p /tmp/p18 || exit 2; done
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
for v in $VARIANTS; do
  R=/tmp/p18/ REPS=0 FORMAT=${FORMAT:-hd} PRE="globalThis.__cone='${v#*:}'" node kf3.mjs ${v%%:*} $FRAMES > /tmp/sess/jobR-${v%%:*}.log 2>&1 || echo "render failed $v"
  rg "^FRAME|PROBLEM" /tmp/sess/jobR-${v%%:*}.log | cut -c1-200
done
cd /tmp/p18 && git checkout -- src/arena/beyond.ts src/arena/roomlight.ts || exit 4
git status --short | wc -l
