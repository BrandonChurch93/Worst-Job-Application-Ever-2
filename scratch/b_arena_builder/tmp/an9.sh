cd /home/user/workspace/wjae
: > /tmp/an9.log
npm run -s seq -- --first 10370 --last 10370 --tier draft --format hd --force >> /tmp/an9.log 2>&1
cp out/work/seq/frame-010370-hd-draft.png /tmp/q-slabsrest-10370.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/an9.log
