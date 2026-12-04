cd /home/user/workspace/wjae
for f in 9190 8034 8540 8600 8684 9174 9250 9200 9225 9503 9556 9055; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render7.log
done
echo ALLDONE >> /tmp/render7.log
