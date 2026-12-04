cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd183; mkdir -p /tmp/k1/sd183
python3 /tmp/k1/pressc.py hold 10238; echo "C EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-cuts.mjs --format preview --frames 10237,10238,10300,10330,10352,10370,10384 --out /tmp/k1/sd183 --tier draft > /tmp/k1/c1a.log 2>&1; echo "C TUNE EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C1 CHAIN DONE
