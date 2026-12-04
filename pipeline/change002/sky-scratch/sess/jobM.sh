cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs j6 9559 9561 9562 9563 9564 9565 9566 > /tmp/sess/jobM1.log 2>&1 || exit 1
cd /tmp/p18 && git checkout -- src/arena/beyond.ts && python3 /tmp/sess/paint.py /tmp/p18 || exit 2
cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs jm 9558 9559 9560 9561 9562 9563 9564 9565 9566 > /tmp/sess/jobM2.log 2>&1 || exit 3
cd /tmp/p18 && git checkout -- src/arena/beyond.ts
