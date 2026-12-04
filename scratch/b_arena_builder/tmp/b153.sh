cd /tmp/c8s-ring
: > /tmp/b153.log
for F in 8100 8400 8700 8900 9300 9400 9560 9800 9900 10000; do
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b153.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s153-$F.png 2>> /tmp/b153.log
done
echo ALLDONE >> /tmp/b153.log
