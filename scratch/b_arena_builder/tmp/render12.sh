cd /home/user/workspace/wjae
for f in 9190 8246 8258 9174 9200 9225 9250; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render12.log
done
echo ALLDONE >> /tmp/render12.log
