cd /tmp/c8s-head
for F in 10106 10166 10250; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b53.log 2>&1
  mv out/work/seq/frame-0*$F-hd-draft.png /tmp/s53-$F-join.png 2>> /tmp/b53.log
done
echo ALLDONE >> /tmp/b53.log
