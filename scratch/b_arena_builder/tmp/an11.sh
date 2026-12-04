cd /home/user/workspace/wjae
: > /tmp/an11.log
for f in 8760 8784 8800 8822 8850 8868; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an11.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/fn-with-$f.png
done
echo ALLDONE >> /tmp/an11.log
