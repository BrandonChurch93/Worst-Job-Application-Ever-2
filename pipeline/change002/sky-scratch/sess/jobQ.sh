cd /tmp/sess
cp /tmp/sess/bt2/src/arena/beyond.ts /tmp/p18/src/arena/beyond.ts && cp /tmp/sess/bt2/src/arena/roomlight.ts /tmp/p18/src/arena/roomlight.ts || exit 2
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ REPS=0 FORMAT=${FORMAT:-hd} node kf3.mjs $TAG $FRAMES > /tmp/sess/jobQ1.log 2>&1 || echo "render failed"
cd /tmp/p18 && git checkout -- src/arena/beyond.ts src/arena/roomlight.ts || exit 4
git status --short | wc -l
