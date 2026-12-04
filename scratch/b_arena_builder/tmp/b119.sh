cd /tmp/c8s-ring
: > /tmp/b119.log
for f in src/arena/ground.ts src/arena/lava/under.ts src/arena/lava/index.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9000 9620 8100; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b119.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s119-$F.png
done
echo ALLDONE >> /tmp/b119.log
