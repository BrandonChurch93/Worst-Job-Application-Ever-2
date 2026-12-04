cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cp /tmp/k1/zz-pose.mjs pipeline/change002/zz-pose.mjs
python3 /tmp/k1/lon.py; echo "C139 LON EXIT $?"
rm -rf /tmp/k1/sd1004
node pipeline/change002/zz-pose.mjs --frames 9480,9700 --name X4 --out /tmp/k1/sd1004 > /tmp/k1/c139-cuts.log 2>&1; echo "C139 POSE EXIT $? $(date -u)"
rm -f pipeline/change002/zz-pose.mjs; git checkout HEAD -- src/film-order.json
echo "C139 RESTORE: dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C139 CHAIN DONE
