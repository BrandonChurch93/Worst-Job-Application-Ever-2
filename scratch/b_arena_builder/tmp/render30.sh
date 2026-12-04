cd /home/user/workspace/wjae
for f in 9230 9160 9400 9340; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render30.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/c3-$f.png
done
echo ALLDONE >> /tmp/render30.log
