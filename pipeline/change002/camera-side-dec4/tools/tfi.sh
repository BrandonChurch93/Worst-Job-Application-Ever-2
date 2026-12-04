cd /tmp/k1/reh
F=/home/user/.perplexity/attachments/364864eb6a2947dd89c6abb913e25706/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch
git apply $F; echo "tfi FIGHT ALONE LAID EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/tfi-tsc.log 2>&1; echo "tfi TSC FIGHT ALONE ON TIP EXIT $?"
git apply -R $F; echo "tfi FIGHT UNLAID EXIT $?"
echo "tfi RESTORE dirty [$(git status --short | tr '\n' ' ')]"
