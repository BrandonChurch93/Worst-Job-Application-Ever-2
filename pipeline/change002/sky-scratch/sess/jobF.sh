cd /tmp/p18 && python3 /tmp/sess/z41P.py /tmp/p18 && npx tsc --noEmit -p . ; echo "TSC EXIT $?"
cd /tmp/sess && R=/tmp/p18/ node ord8.mjs zg 7620 7640 7643 9900 7620 9900 7640 9900 7643 9562; echo "FIX DRAW EXIT $?"
cd /tmp/p18 && git checkout -- src && python3 /tmp/sess/z42P.py /tmp/p18
cd /tmp/sess && R=/tmp/p18/ node ord8.mjs zo 9562 9563 9564; echo "LEG0 DRAW EXIT $?"
cd /tmp/p18 && git checkout -- src && git status --short | wc -l
