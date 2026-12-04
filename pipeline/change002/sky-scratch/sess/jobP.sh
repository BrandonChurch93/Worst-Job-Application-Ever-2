cd /tmp/sess
python3 /tmp/sess/bolt10.py /tmp/p18 || exit 2
python3 /tmp/sess/bedoff.py /tmp/p18 || exit 2
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ REPS=0 FORMAT=preview PRE='globalThis.__bedOff=true' node kf3.mjs kq $FRAMES > /tmp/sess/jobP1.log 2>&1 || exit 3
cd /tmp/p18 && git checkout -- src/arena/beyond.ts src/arena/roomlight.ts || exit 4
git status --short | wc -l
