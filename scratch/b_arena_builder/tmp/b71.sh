cd /tmp/c8s-head
: > /tmp/b71.log
for F in 10250; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b71.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s71-$F-join.png
done
echo ALLDONE >> /tmp/b71.log
