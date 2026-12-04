cd /tmp/sess
R=/tmp/cc/ TIER=final FORMAT=preview node kf6.mjs cf 7279 7648 7650 > /tmp/sess/jobF.log 2>&1; echo "final draw exit $?"
R=/tmp/cc/ TIER=review FORMAT=preview node kf6.mjs cr 7279 7648 > /tmp/sess/jobR.log 2>&1; echo "review draw exit $?"
rm -f K/cfA-f7279.png K/crA-f7279.png
cd /tmp/p18 && git status --short | wc -l && git switch -q --detach cb4be3a6 && git rev-parse --short=8 HEAD
cd /tmp/sess && R=/tmp/p18/ REPS=0 node kf3.mjs y43 600 5600 7000 > /tmp/sess/y43.log 2>&1; echo "join draw exit $?"
cd /tmp/p18 && git switch -q agent/c8s-sky-item8 && git rev-parse --short=8 HEAD && git status --short | wc -l
cd /tmp/sess && python3 cmpf.py y42 y43 600 5600 7000
