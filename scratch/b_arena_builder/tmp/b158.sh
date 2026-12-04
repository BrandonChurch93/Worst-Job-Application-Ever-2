cd /tmp/c8s-ring
: > /tmp/b158.log
for F in 9560; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b158.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s158-$F.png 2>> /tmp/b158.log
done
echo ALLDONE >> /tmp/b158.log
