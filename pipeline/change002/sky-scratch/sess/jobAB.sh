cd /tmp/sess
R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs t6 8076 8082 8088 10000 > /tmp/sess/jobA.log 2>&1; echo "A EXIT $?"
cd /tmp/p18 && git checkout -- src/arena/beyond.ts && sed -i '38s/face: \[0, 2, 1, 12\]/face: [1, 2, 1, 12]/' src/arena/beyond.ts && git diff --stat | tail -1
cd /tmp/sess && R=/tmp/p18/ REPS=0 FORMAT=hd node kf3.mjs t0 8076 8088 > /tmp/sess/jobB.log 2>&1; echo "B EXIT $?"
cd /tmp/p18 && git checkout -- src/arena/beyond.ts && git status --short | wc -l
