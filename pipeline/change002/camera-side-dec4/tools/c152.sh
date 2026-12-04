cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C152 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C152 HOOK EXIT $?"
cp /tmp/k1/zz-path.mjs pipeline/change002/zz-path.mjs
rm -rf /tmp/k1/sd1015
node pipeline/change002/zz-path.mjs --frames 9629,9630,9631 --paths 0.0.0.2.0.7.8.9,0.0.0.2.0.7.8 --out /tmp/k1/sd1015 > /tmp/k1/c152-path.log 2>&1; echo "C152 PATH EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-path.mjs
echo "C152 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C152 CHAIN DONE
