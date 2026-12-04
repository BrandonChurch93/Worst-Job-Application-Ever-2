cd /home/user/workspace/wjae
for f in 9980 8790 8822; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f8.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl8-$f.png; done
sed -i '1596a\      pool.meshes.forEach((m) => { m.visible = false }) // TESTLINE' src/arena/lava/index.ts
f=9980; npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f8.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl8-nopool-$f.png
sed -i '/TESTLINE/d' src/arena/lava/index.ts
echo ALLDONE >> /tmp/f8.log
