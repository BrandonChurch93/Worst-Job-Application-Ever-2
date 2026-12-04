cd /home/user/workspace/wjae
for f in 8252 8246 8258 9055 9174 9200 9225 9250 9503; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render13.log
done
echo ALLDONE >> /tmp/render13.log
