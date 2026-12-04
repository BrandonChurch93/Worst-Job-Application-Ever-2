cd /home/user/workspace/wjae
for f in 9340; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render22.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/tops-$f.png
done
echo ALLDONE >> /tmp/render22.log
