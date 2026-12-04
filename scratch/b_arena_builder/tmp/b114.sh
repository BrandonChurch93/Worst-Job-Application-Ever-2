cd /tmp/c8s-ring
: > /tmp/b114.log
for F in 8500 8620; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b114.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s114-$F.png
done
echo ALLDONE >> /tmp/b114.log
