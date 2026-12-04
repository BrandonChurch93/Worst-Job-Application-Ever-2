cd /home/user/workspace/wjae
for f in 9160 9230 9340 9400; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/$f /" >> /tmp/render43.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/m1-$f.png
done
echo ALLDONE >> /tmp/render43.log
