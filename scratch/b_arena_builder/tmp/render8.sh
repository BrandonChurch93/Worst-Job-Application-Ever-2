cd /home/user/workspace/wjae
until grep -q ALLDONE /tmp/render7.log 2>/dev/null; do sleep 2; done
for f in 9212 9238 9244; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render8.log
done
echo ALLDONE >> /tmp/render8.log
