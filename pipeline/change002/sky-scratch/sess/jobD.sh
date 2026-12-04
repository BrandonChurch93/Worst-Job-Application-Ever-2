cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=preview node kf3.mjs ap 9666 9667 9668 > /tmp/sess/jobD1.log 2>&1 || exit 1
python3 /tmp/sess/arms.py /tmp/p18 -100000 || exit 2
R=/tmp/p18/ REPS=0 FORMAT=preview node kf3.mjs ao 9667 9668 > /tmp/sess/jobD2.log 2>&1 || exit 3
cd /tmp/p18 && git checkout -- src/arena/beyond.ts || exit 4
git status --short | wc -l
