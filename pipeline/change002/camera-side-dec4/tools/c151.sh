cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C151 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C151 HOOK EXIT $?"
cp /tmp/k1/zz-own.mjs pipeline/change002/zz-own.mjs
rm -rf /tmp/k1/sd1014
node pipeline/change002/zz-own.mjs --frames 9629 --box 305,150,392,272 --out /tmp/k1/sd1014 > /tmp/k1/c151-own.log 2>&1; echo "C151 OWN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-own.mjs
echo "C151 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C151 CHAIN DONE
