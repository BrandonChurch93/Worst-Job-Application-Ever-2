cd /home/user/workspace/wjae
for f in 9640 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f12.log 2>&1; cp out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-on-$f.png; done
sed -i '/^      lava\.pose(/a\      lava.object.visible = false; lava.standing.visible = false // TESTLINE' src/arena/index.ts
for f in 9640 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f12.log 2>&1; cp out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-off-$f.png; done
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/f12.log
