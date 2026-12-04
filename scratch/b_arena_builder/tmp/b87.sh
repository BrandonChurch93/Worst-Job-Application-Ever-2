cd /tmp/c8s-head
: > /tmp/b87.log
for F in 10250; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b87.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s87-$F-join.png
done
echo ALLDONE >> /tmp/b87.log
