cd /home/user/workspace/wjae
for f in 9503 9250 9556 8258 9055 9587 9190 9110 9114 9118 9122 9126 9130 9134 9138 9142 9146 9150 9154 9390 9394 9398 9402 9406 9410 9414 9418 9422 9426 9430 9434; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render.log
done
echo ALLDONE >> /tmp/render.log
