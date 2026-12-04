cd /home/user/workspace/wjae
: > /tmp/an8.log
npm run -s seq -- --first 10370 --last 10370 --tier draft --format hd --force >> /tmp/an8.log 2>&1
cp out/work/seq/frame-0010370-hd-draft.png /tmp/q-lavaoff-10370.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/an8.log
