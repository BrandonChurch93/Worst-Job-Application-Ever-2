cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C145 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C145 HOOK EXIT $?"
cp /tmp/k1/zz-own.mjs pipeline/change002/zz-own.mjs
grep -n "  A9:" src/boss/film/shots.ts
rm -rf /tmp/k1/sd1010
node pipeline/change002/zz-own.mjs --frames 9629 --box 290,415,430,528 --out /tmp/k1/sd1010 > /tmp/k1/c145-own.log 2>&1; echo "C145 OWN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-own.mjs
echo "C145 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C145 CHAIN DONE
