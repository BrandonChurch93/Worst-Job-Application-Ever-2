cd /tmp/c8s-head
: > /tmp/b104.log
for F in 10250 10106 10166; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b104.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s104-$F-join.png
done
echo ALLDONE >> /tmp/b104.log
