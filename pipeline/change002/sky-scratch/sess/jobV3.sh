cd /tmp/p18
python3 /tmp/sess/z38P.py /tmp/p18 && npx tsc --noEmit -p . ; echo "TSC EXIT $?"
cd /tmp/sess && R=/tmp/p18/ node ord8.mjs zl 7279 9562 7279 9900 7279 9900 10437
cd /tmp/p18 && git checkout -- src && git status --short | wc -l
