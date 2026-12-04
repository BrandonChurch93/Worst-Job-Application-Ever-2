cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
F="tests/b-boss-bar.test.ts tests/c8s-boss-bar-clear.test.ts tests/c8s-fight-page.test.ts tests/c8s-wire.test.ts tests/k-bar.test.ts"
npx vitest run $F > /tmp/k1/t36a.log 2>&1; echo "WITHOUT MEND TEST EXIT $?"
python3 /tmp/k1/o1edit.py; echo "APPLY EXIT $?"; git diff --stat | tail -1
npx vitest run $F > /tmp/k1/t36b.log 2>&1; echo "WITH MEND TEST EXIT $?"
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
