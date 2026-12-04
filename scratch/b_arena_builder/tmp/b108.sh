cd /tmp/c8s-head
: > /tmp/b108.log
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
cp /home/user/workspace/wjae/src/arena/clear.ts src/arena/clear.ts
F=10250
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b108.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s108-$F-words.png
sed -i 's/stain: 0.12/stain: 0.0/' src/arena/lava/under.ts
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b108.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s108-$F-nostain.png
git checkout -q -f src/arena/lava/under.ts
echo ALLDONE >> /tmp/b108.log
