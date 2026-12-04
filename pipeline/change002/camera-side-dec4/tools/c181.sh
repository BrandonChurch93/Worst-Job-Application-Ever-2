cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C181 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C181 LON EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/zz-rev.mjs
rm -rf /tmp/k1/sd1045
node pipeline/change002/zz-rev.mjs --frames 9599 --tier review --out /tmp/k1/sd1045 > /tmp/k1/c181-9599.log 2>&1; echo "C181 REVIEW 9599 (film 9033) EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
node pipeline/change002/zz-rev.mjs --frames 9629 --tier review --out /tmp/k1/sd1045 > /tmp/k1/c181-9629.log 2>&1; echo "C181 REVIEW 9629 (film 9063) EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-rev.mjs
echo "C181 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C181 CHAIN DONE
