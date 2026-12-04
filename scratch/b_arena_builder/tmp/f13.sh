cd /home/user/workspace/wjae
for f in 9640 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f13.log 2>&1; cp out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-mag-$f.png; done
sed -i '/TESTLINE/d' src/arena/lava/index.ts
for f in 9640 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f13.log 2>&1; cp out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-on2-$f.png; done
echo ALLDONE >> /tmp/f13.log
