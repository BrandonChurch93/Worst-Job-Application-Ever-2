cd /home/user/workspace/wjae
for f in 9130 9150 9190 9220 9055 9390 9402 9414 9426 9838; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render4.log
done
echo ALLDONE >> /tmp/render4.log
