cd /home/user/workspace/wjae
for f in 9840 10000; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render36.log
  cp out/work/seq/frame-0$(printf %05d $f)-hd-draft.png /tmp/h1-$f.png
done
sed -i '/TESTLINE/d' src/arena/index.ts
for f in 9700 9230 9160; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render36.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/g2-$f.png
done
echo ALLDONE >> /tmp/render36.log
