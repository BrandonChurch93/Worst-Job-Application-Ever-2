cd /home/user/workspace/wjae
for f in 8246 8252 8258 9055 9190 9503 9556 9587 9174 9200 9225 9250 8034 8540 8600 8684 9390 9396 9402 9408 9414 9420 9426 9432; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render5.log
done
for f in 8252; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f again /" >> /tmp/render5.log; done
echo ALLDONE >> /tmp/render5.log
