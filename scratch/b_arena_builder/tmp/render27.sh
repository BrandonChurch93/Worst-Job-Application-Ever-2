cd /home/user/workspace/wjae
for f in 9400 9063 9230 9340; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render27.log
done
echo ALLDONE >> /tmp/render27.log
