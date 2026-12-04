cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs kp 9558 9560 9565 > /tmp/sess/jobB1.log 2>&1 || exit 1
python3 /tmp/sess/bolt6.py /tmp/p18 "$(cat /tmp/sess/bolt6.args)" || exit 2
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs k6 9558 9565 > /tmp/sess/jobB2.log 2>&1 || exit 3
cd /tmp/p18 && git checkout -- src/arena/beyond.ts src/arena/roomlight.ts || exit 4
