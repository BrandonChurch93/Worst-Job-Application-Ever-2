cd /tmp/c8s-ring
: > /tmp/b111.log
for F in 8752 8762 8780 8810; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b111.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s111-$F.png
done
echo ALLDONE >> /tmp/b111.log
