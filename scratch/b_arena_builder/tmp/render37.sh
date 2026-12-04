cd /home/user/workspace/wjae
for f in 10000; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render37.log
  cp out/work/seq/frame-0$(printf %05d $f)-hd-draft.png /tmp/h2-$f.png
done
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/render37.log
