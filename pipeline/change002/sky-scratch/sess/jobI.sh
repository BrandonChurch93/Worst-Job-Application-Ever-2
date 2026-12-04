cd /tmp/p18 && python3 /tmp/sess/z35P.py /tmp/p18 && python3 /tmp/sess/z45P.py /tmp/p18 && npx tsc --noEmit -p . ; echo "TSC EXIT $?"
cd /tmp/sess && R=/tmp/p18/ node ordD.mjs zx 7200 9562 10437 9562 10437 9562 9900 7200; echo "DISPOSE DRAW EXIT $?"
cd /tmp/p18 && git checkout -- src && git status --short
