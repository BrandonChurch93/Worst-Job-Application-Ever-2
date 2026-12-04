cd /home/user/workspace/wjae
: > /tmp/fl2.log
for f in 9130 9140; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/fl2.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl-off-$f.png
done
echo ALLDONE >> /tmp/fl2.log
