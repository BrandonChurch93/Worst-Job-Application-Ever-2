cd /tmp/p18
python3 /tmp/sess/z38P.py /tmp/p18 && git diff --stat | tail -1
bash /tmp/sess/live55.sh
cd /tmp/p18 && npx vitest run tests/c8s-sky.test.ts tests/c8s-roomlight.test.ts 2>&1 | tail -4; echo "VITEST EXIT ${PIPESTATUS[0]}"
git diff > /tmp/sess/order-mend-v3.diff
git checkout -- src && git status --short | wc -l
