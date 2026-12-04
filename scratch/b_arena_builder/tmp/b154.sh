cd /tmp/c8s-ring
: > /tmp/b154.log
for F in 8400; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b154.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s154-$F.png 2>> /tmp/b154.log
done
echo ALLDONE >> /tmp/b154.log
