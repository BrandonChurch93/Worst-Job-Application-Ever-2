cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
npx tsc --noEmit -p . ; echo "C160 TSC EXIT $?"
python3 /tmp/k1/lon.py; echo "C160 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C160 HOOK EXIT $?"
cp /tmp/k1/zz-mask.mjs pipeline/change002/zz-mask.mjs
grep -n "  A2:\|  A3:" src/boss/film/shots.ts
rm -rf /tmp/k1/sd1020 /tmp/k1/sd1021
node pipeline/change002/zz-mask.mjs --frames 9599,9600,9601,9602,9603,9606,9613,9619 --out /tmp/k1/sd1020 > /tmp/k1/c160-a3.log 2>&1; echo "C160 A3 EXIT $? $(date -u)"
node pipeline/change002/zz-mask.mjs --frames 9548,9556,9563,9572,9581,9590,9596,9598 --out /tmp/k1/sd1021 > /tmp/k1/c160-a2.log 2>&1; echo "C160 A2 EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-mask.mjs
echo "C160 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C160 CHAIN DONE
