cd /tmp/c8s-head
: > /tmp/b99.log
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
cp /home/user/workspace/wjae/src/arena/lava/under.ts src/arena/lava/under.ts
for F in 10250; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b99.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s99-$F-join.png
done
echo ALLDONE >> /tmp/b99.log
