cd /home/user/workspace/wjae
: > /tmp/an4.log
for f in 8760 8775 9860 9980 9700; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an4.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/cn-with-$f.png
done
echo ALLDONE >> /tmp/an4.log
