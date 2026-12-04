cd /tmp/c8s-ring
: > /tmp/b116.log
for f in src/arena/ground.ts src/arena/lava/under.ts src/arena/lava/index.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 8500 8620 8300 9000; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b116.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s116-$F.png
done
echo ALLDONE >> /tmp/b116.log
