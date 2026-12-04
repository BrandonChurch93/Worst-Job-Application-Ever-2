cd /home/user/workspace/wjae
for f in 9612 9640 9700 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f14.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-mag-$f.png; done
sed -i '/TESTLINE/d' src/arena/lava/index.ts
for f in 9612 9640 9700 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f14.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/btn-on2-$f.png; done
echo ALLDONE >> /tmp/f14.log
