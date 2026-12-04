cd /tmp/c8s-ring
: > /tmp/b139.log
for f in src/arena/lava/index.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9050 9135 9500 9640; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b139.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s139-$F.png 2>> /tmp/b139.log
done
echo ALLDONE >> /tmp/b139.log
