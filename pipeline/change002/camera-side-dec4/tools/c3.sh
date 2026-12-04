cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd185; mkdir -p /tmp/k1/sd185
python3 /tmp/k1/pressc.py hold 10238 "{ on: 'arena', at: [905, 640], lift: 30, az: -90, el: 34, tall: 220, fov: 40, drop: 0.19, open: 0.35 }"; echo "C EDIT EXIT $?"
python3 /tmp/k1/o9a.py; echo "HOOK EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-off.mjs --format preview --frames 10352 --off arena-finish,power-crater,finish-quake,arena-wisps,finish-fx,boss-look1-fx,boss-look1-shade,arena-fire-smoke-columns,arena-lava,arena-wounds,finish --out /tmp/k1/sd185 > /tmp/k1/c3a.log 2>&1; echo "C OFF EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts src/shell/view.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C3 CHAIN DONE
