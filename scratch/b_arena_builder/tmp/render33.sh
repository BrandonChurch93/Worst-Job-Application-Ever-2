cd /home/user/workspace/wjae
for f in 9620 9660 9700 9760 9840 9920 10000 10040; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render33.log
  cp out/work/seq/frame-0$(printf %05d $f)-hd-draft.png /tmp/d1-$f.png
done
echo ALLDONE >> /tmp/render33.log
