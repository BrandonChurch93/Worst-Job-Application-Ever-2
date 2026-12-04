cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=preview node kf3.mjs ap 9664 9665 9669 9670 9671 9672 9673 9674 9675 9676 > /tmp/sess/jobE1.log 2>&1 || exit 1
python3 /tmp/sess/arms.py /tmp/p18 6 || exit 2
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ REPS=0 FORMAT=preview node kf3.mjs am 9664 9665 9666 9667 9668 9669 9670 9671 9672 9673 9674 9675 9676 > /tmp/sess/jobE2.log 2>&1 || exit 3
cd /tmp/p18 && git checkout -- src/arena/beyond.ts || exit 4
git status --short | wc -l
