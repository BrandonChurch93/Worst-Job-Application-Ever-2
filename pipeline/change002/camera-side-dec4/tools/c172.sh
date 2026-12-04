cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C172 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C172 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C172 HOOK EXIT $?"
cp /tmp/k1/zz-pair.mjs pipeline/change002/
rm -rf /tmp/k1/sd1035 /tmp/k1/sd1036
cp /tmp/k1/shots-wa9-warnA.ts src/boss/film/shots.ts
npx tsc --noEmit -p . ; echo "C172 TSC A EXIT $?"
node pipeline/change002/zz-pair.mjs --frames 8392,8398,8403 --path 0.1.0 --out /tmp/k1/sd1035 > /tmp/k1/c172-A.log 2>&1; echo "C172 A EXIT $? $(date -u)"
cp /tmp/k1/shots-wa9-warnB.ts src/boss/film/shots.ts
npx tsc --noEmit -p . ; echo "C172 TSC B EXIT $?"
node pipeline/change002/zz-pair.mjs --frames 8392,8398,8403 --path 0.1.0 --out /tmp/k1/sd1036 > /tmp/k1/c172-B.log 2>&1; echo "C172 B EXIT $? $(date -u)"
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-pair.mjs
echo "C172 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C172 SHOTS BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C172 CHAIN DONE
