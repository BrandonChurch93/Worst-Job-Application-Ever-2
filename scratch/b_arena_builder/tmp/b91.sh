cd /tmp/c8s-head
: > /tmp/b91.log
npm run -s seq -- --first 10250 --last 10250 --tier draft --format hd --force >> /tmp/b91.log 2>&1
mv out/work/seq/frame-0*10250-hd-draft.png /tmp/s91-10250-a.png
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
cp /home/user/workspace/wjae/src/arena/lava/under.ts src/arena/lava/under.ts
npm run -s seq -- --first 10250 --last 10250 --tier draft --format hd --force >> /tmp/b91.log 2>&1
mv out/work/seq/frame-0*10250-hd-draft.png /tmp/s91-10250-b.png
echo ALLDONE >> /tmp/b91.log
