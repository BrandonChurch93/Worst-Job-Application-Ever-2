cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail /home/user/workspace | tail -1)"
cp /home/user/workspace/wja/pipeline/change002/zz-cuts.mjs pipeline/change002/zz-cuts.mjs
python3 /tmp/k1/lon.py; echo "C132 LON EXIT $?"
python3 - <<'P'
p='src/boss/film/shots.ts'; s=open(p).read()
a="  A9: [lens('mid', -143, 12, 310, 46, { at: [720, 590], lift: 185 })],"
b="  A9: closer(lens('mid', -143, 12, 310, 46, { at: [720, 590], lift: 185 }), 0.7, { lift: 215 }),"
assert s.count(a)==1; open(p,'w').write(s.replace(a,b)); print('set')
P
echo "C132 SET EXIT $?"
rm -rf /tmp/k1/sd991; mkdir -p /tmp/k1/sd991
node pipeline/change002/zz-cuts.mjs --format preview --frames 9620,9626,9630,9634,9638,9642,9646,9650,9653,9656 --name W6 --out /tmp/k1/sd991 --tier draft > /tmp/k1/c132-cuts.log 2>&1; echo "C132 CUTS EXIT $? $(date -u)"
rm -f pipeline/change002/zz-cuts.mjs; git checkout HEAD -- src/film-order.json src/boss/film/shots.ts
echo "C132 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail /home/user/workspace | tail -1)"
echo C132 CHAIN DONE
