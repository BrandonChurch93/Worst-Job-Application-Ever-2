cd /home/user/workspace/wjae
for f in 9230 9120 9063 9400; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render19.log
done
echo ALLDONE >> /tmp/render19.log
