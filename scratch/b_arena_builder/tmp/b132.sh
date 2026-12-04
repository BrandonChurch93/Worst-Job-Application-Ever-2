cd /tmp/c8s-ring
: > /tmp/b132.log
for F in 8262 9050 9395 9500 9640 9900; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b132.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s132-$F.png 2>> /tmp/b132.log
done
echo ALLDONE >> /tmp/b132.log
