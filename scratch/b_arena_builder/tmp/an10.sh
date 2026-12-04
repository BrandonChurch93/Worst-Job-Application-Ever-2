cd /home/user/workspace/wjae
: > /tmp/an10.log
for f in 8782 8800; do
npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an10.log 2>&1
cp out/work/seq/frame-00$f-hd-draft.png /tmp/en-nowave-$f.png
done
sed -i '/TESTLINE/d' src/arena/lava/index.ts
echo ALLDONE >> /tmp/an10.log
