cd /tmp/c8s-ring
: > /tmp/b128.log
for F in 9135 9258; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b128.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s128-$F.png
done
echo ALLDONE >> /tmp/b128.log
