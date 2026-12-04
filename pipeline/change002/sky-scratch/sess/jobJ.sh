cd /tmp/p18 && python3 /tmp/sess/z35P.py /tmp/p18 && python3 /tmp/sess/z45P.py /tmp/p18 && python3 /tmp/sess/z46P.py /tmp/p18 boss && npx tsc --noEmit -p . ; echo "TSC EXIT $?"
cd /tmp/sess && R=/tmp/p18/ node ordE.mjs zy 7200 9562 10437 9562 9900 10437 9900; echo "LEAK DRAW EXIT $?"
cd /tmp/p18 && git checkout -- src && git status --short
