cd /tmp/c8s-ring
: > /tmp/b127.log
for F in 9135 9200 9258 9335 9400 9445 9500 9562 9660 9760 9838 9900; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b127.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s127-$F.png
done
echo ALLDONE >> /tmp/b127.log
