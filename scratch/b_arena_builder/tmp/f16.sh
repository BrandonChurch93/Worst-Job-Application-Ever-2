cd /home/user/workspace/wjae
for f in 8790 8868; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f16.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s16m-$f.png; done
sed -i '/TESTLINE/d' src/arena/lava/index.ts
echo ALLDONE >> /tmp/f16.log
