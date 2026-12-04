cd /tmp/c8s-ring
: > /tmp/b113.log
for F in 8252 8500 9000 9110 9135 9335 9445 9562 9620 9700 9880 9945; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b113.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s113-$F.png
done
echo ALLDONE >> /tmp/b113.log
