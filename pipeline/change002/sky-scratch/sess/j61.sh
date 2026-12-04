cd /tmp/cc_w7
ROW88_OUT=/tmp/sess/hold-$1.txt npx vitest run tests/zz-row88b.test.ts > /tmp/sess/$1-hb.log 2>&1; echo "HOLD PRINT $1 EXIT $?"; cat /tmp/sess/hold-$1.txt
