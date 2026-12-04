cd /tmp/sess
python3 /tmp/sess/z28P.py /tmp/p18 || exit 2
(cd /tmp/p18 && npx tsc --noEmit -p . ; echo "EXIT tsc $?")
R=/tmp/p18/ FORMAT=preview node kf5.mjs zw 9562 9563 9564 2>&1 | rg "^FRAME|PROBLEM"
R=/tmp/p18/ FORMAT=preview TIER=review node kf5.mjs zwr 9562 2>&1 | rg "^FRAME|PROBLEM"
cd /tmp/p18 && git checkout -- src || exit 4
git status --short | wc -l
cd /tmp/sess
R=/tmp/p18/ FORMAT=preview node kf5.mjs zuc 9562 10422 10437 10452 10467 2>&1 | rg "^FRAME|PROBLEM"
