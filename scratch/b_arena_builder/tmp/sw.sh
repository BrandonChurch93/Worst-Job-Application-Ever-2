cd /home/user/workspace/wjae
: > /tmp/sw.log
f=9620
npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/sw.log 2>&1
cp out/work/seq/frame-00$f-hd-draft.png /tmp/sw-$f-plain.png
sed -i '173a\      lava.standing.visible = false // TESTLINE\n      lava.object.visible = false // TESTLINE' src/arena/index.ts
npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/sw.log 2>&1
cp out/work/seq/frame-00$f-hd-draft.png /tmp/sw-$f-lavaoff.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/sw.log
