cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd184; mkdir -p /tmp/k1/sd184
python3 /tmp/k1/pressc.py hold 10238 "{ on: 'arena', at: [905, 640], lift: 30, az: -90, el: 34, tall: 205, fov: 40, drop: 0.2 }"; echo "C EDIT EXIT $?"
python3 /tmp/k1/o9a.py; echo "HOOK EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-off.mjs --format preview --frames 10352 --names 1 --out /tmp/k1/sd184 > /tmp/k1/c2a.log 2>&1; echo "C NAMES EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts src/shell/view.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C2 CHAIN DONE
