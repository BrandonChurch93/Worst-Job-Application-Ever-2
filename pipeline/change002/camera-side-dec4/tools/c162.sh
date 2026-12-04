cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C162 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C162 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C162 HOOK EXIT $?"
cp /tmp/k1/zz-own.mjs /tmp/k1/zz-mask.mjs pipeline/change002/
rm -rf /tmp/k1/sd1023 /tmp/k1/sd1024 /tmp/k1/sd1025 /tmp/k1/sd1026
node pipeline/change002/zz-own.mjs --frames 9590 --box 190,270,280,400 --out /tmp/k1/sd1023 > /tmp/k1/c162-own.log 2>&1; echo "C162 OWN EXIT $? $(date -u)"
node pipeline/change002/zz-mask.mjs --frames 9548,9554,9560,9566,9572,9578,9584,9590,9596 --out /tmp/k1/sd1024 > /tmp/k1/c162-six.log 2>&1; echo "C162 SIX EXIT $? $(date -u)"
cp /tmp/k1/shots-wa9-try3.ts src/boss/film/shots.ts
npx tsc --noEmit -p . ; echo "C162 TSC TRY3 EXIT $?"
node pipeline/change002/zz-mask.mjs --frames 9548,9552,9556 --out /tmp/k1/sd1025 > /tmp/k1/c162-a2t.log 2>&1; echo "C162 A2 TRY3 EXIT $? $(date -u)"
node pipeline/change002/zz-mask.mjs --frames 9599,9601,9603,9606,9613 --out /tmp/k1/sd1026 > /tmp/k1/c162-a3t.log 2>&1; echo "C162 A3 TRY3 EXIT $? $(date -u)"
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-own.mjs pipeline/change002/zz-mask.mjs
echo "C162 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C162 SHOTS BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C162 CHAIN DONE
