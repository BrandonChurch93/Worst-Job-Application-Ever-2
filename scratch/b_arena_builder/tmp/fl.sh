cd /home/user/workspace/wjae
: > /tmp/fl.log
for f in 9118 9124 9130 9140 9160; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/fl.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl-$f.png
done
echo ALLDONE >> /tmp/fl.log
