cd /tmp/k1/wa9
T=${1:-T0}
OFF=8100,8229,8600,8760,8800,9000,9300,9760,9850,10250,10310,10345,10370
ON=8416,8545,8916,9103,9226,13242,13332,13732,13792,13827,13852
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) $T free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C147 $T SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/nob.py; echo "C147 $T NOB EXIT $?"
python3 /tmp/k1/camera-pose-hook.py; echo "C147 $T HOOK EXIT $?"
if [ "$T" = T1 ]; then git apply /tmp/k1/way-a.patch; echo "C147 $T WAY A EXIT $?"; fi
git diff --stat -- src/pages/step4/index.ts | tail -1
cp /tmp/k1/camera-pose-dump.mjs pipeline/change002/zz-pose.mjs
mkdir -p /tmp/k1/pf; rm -rf /tmp/k1/pf/$T-off /tmp/k1/pf/$T-on
node pipeline/change002/zz-pose.mjs --frames $OFF --name P --out /tmp/k1/pf/$T-off > /tmp/k1/c147-$T-off.log 2>&1; echo "C147 $T OFF EXIT $? $(date -u)"
python3 /tmp/k1/lon.py; echo "C147 $T LON EXIT $?"
node pipeline/change002/zz-pose.mjs --frames $ON --name P --out /tmp/k1/pf/$T-on > /tmp/k1/c147-$T-on.log 2>&1; echo "C147 $T ON EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/pages/step4/index.ts; rm -f pipeline/change002/zz-pose.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C147 $T SHOTS BACK EXIT $?"
echo "C147 $T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo "C147 $T CHAIN DONE"
