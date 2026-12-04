cd /home/user/workspace/wjae
for f in 10000 10040 9660; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render39.log
  cp out/work/seq/frame-0$(printf %05d $f)-hd-draft.png /tmp/i1-$f.png
done
echo ALLDONE >> /tmp/render39.log
