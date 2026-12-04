cd /home/user/workspace/wjae
until grep -q ALLDONE /tmp/render.log; do sleep 3; done
for f in 9130 9055 9503 9587 9838 9110 9114 9118 9122 9126 9134 9138 9142 9146 9150 9154; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f again /" >> /tmp/render.log
done
npm run -s seq -- --first 9055 --last 9055 --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/9055 third /" >> /tmp/render.log
echo ALLDONE2 >> /tmp/render.log
