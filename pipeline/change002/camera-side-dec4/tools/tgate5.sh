cd /tmp/k1/reh
N=/tmp/k1/camera-NEW-name-line-k-fight-shots.patch
F=/home/user/.perplexity/attachments/364864eb6a2947dd89c6abb913e25706/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
git apply $P; echo "$T FINAL LAID EXIT $?"
for r in $RS; do git apply $r; echo "$T RIDER $(basename $r | cut -c1-14) LAID EXIT $?"; done
git apply $N; echo "$T NAME LAID EXIT $?"
if [ -n "$FI" ]; then for q in /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-film-only-the-fore-shoe-of-9043-and-9044-set-d.patch /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-film-only-the-throw-of-9046-to-9062-is-drawn-o.patch /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-he-rises-by-steps-after-the-throw-own-9064-to-.patch $F; do git apply $q; echo "$T FIGHT $(md5sum < $q | cut -c1-8) LAID EXIT $?"; done; fi
echo "$T shots $(md5sum < src/boss/film/shots.ts | cut -c1-8) lens-test $(md5sum < tests/k-fight-lens.test.ts | cut -c1-8)"
npx vitest run tests/k-*.test.ts > /tmp/k1/$T-vitest.log 2>&1; echo "$T K TESTS EXIT $?"
npx vitest run tests/k-fight-long.test.ts tests/k-fight-shots.test.ts > /tmp/k1/$T-twin.log 2>&1; echo "$T TWIN AND SHOTS TESTS EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/$T-tsc.log 2>&1; echo "$T TSC EXIT $?"
if [ -n "$FI" ]; then for q in $F /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-he-rises-by-steps-after-the-throw-own-9064-to-.patch /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-film-only-the-throw-of-9046-to-9062-is-drawn-o.patch /home/user/.perplexity/attachments/63c98b898bb04355be6c025f7a36c356/0001-Fight-film-only-the-fore-shoe-of-9043-and-9044-set-d.patch; do git apply -R $q; echo "$T FIGHT UNLAID EXIT $?"; done; fi
git apply -R $N; echo "$T NAME UNLAID EXIT $?"
for r in $(echo $RS | tr ' ' '\n' | tac); do git apply -R $r; echo "$T RIDER UNLAID EXIT $?"; done
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ)"
echo $T CHAIN DONE
