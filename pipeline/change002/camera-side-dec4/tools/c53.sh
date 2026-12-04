cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/clean; git worktree prune; git worktree add --detach /tmp/k1/clean 3842fe27 > /dev/null 2>&1; echo "C53 WT EXIT $?"
ln -s /home/user/workspace/wja/node_modules /tmp/k1/clean/node_modules
(cd /tmp/k1/clean; echo "CLEAN HEAD $(git rev-parse --short=8 HEAD) status lines $(git status --short | grep -v node_modules | wc -l)"; rm -rf /tmp/k1/sd480; mkdir -p /tmp/k1/sd480; node pipeline/change002/camera-frames.mjs --frames 8440 --out /tmp/k1/sd480 --tier draft > /tmp/k1/c53-clean.log 2>&1; echo "C53 CLEAN FRAME EXIT $?")
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 > /dev/null && python3 /tmp/k1/close9.py 80; echo "C53 EDIT T9 EXIT $?"
rm -rf /tmp/k1/sd481 /tmp/k1/sd482; mkdir -p /tmp/k1/sd481 /tmp/k1/sd482
node pipeline/change002/zz-cuts.mjs --format preview --frames 8682,8683 --out /tmp/k1/sd481 --tier draft > /tmp/k1/c53-t9.log 2>&1; echo "C53 PAIR T9 EXIT $?"
python3 /tmp/k1/via9.py "{ on: 'arrow', at: [180, 504], lift: 18, az: -180, el: 24, tall: 80, fov: 24, drop: 0.06, open: 0.6, ease: [0, 1] }" "{ on: 'arrow', at: [170, 499], lift: 18, az: -181, el: 18, tall: 62, fov: 24, drop: 0.06, open: 0.6 }" "{ on: 'arrow', at: [219.09, 486.54], lift: 18, az: -179.49, el: 25.05, tall: 58.29, fov: 24, drop: 0.06, open: 0.6 }"; echo "C53 VIA EXIT $?"
npx tsc --noEmit -p .; echo "C53 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8540,8560,8580,8600,8640,8682,8683 --out /tmp/k1/sd482 --tier draft > /tmp/k1/c53-bend.log 2>&1; echo "C53 BEND EXIT $?"
git diff > /tmp/k1/c53-scratch.diff
git checkout HEAD -- src; echo "C53 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C53 CHAIN DONE
