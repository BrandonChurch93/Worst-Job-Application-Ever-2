cd /home/user/workspace/wjae
for f in 9503 9556 9055 8258 9190 9587 9174 9250; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render6.log
done
for f in 8034 8540 8600 8684; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render6.log; done
echo ALLDONE >> /tmp/render6.log
