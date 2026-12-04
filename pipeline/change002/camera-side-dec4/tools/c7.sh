cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd193; mkdir -p /tmp/k1/sd193
python3 /tmp/k1/pressc.py cut 10300 "{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }" 10400; echo "C7 EDIT EXIT $?"
python3 /tmp/k1/o9a.py; echo "HOOK EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-trace.mjs --format preview --frames 10340 --children beyond --out /tmp/k1/sd193 > /tmp/k1/c7a.log 2>&1; echo "C7 TRACE EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts src/shell/view.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C7 CHAIN DONE
