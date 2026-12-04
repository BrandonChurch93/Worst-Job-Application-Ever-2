cd /tmp/c8s-head
: > /tmp/b100.log
for F in 10106 10166; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b100.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s100-$F-join.png
done
echo ALLDONE >> /tmp/b100.log
