cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b170.log
for F in 8400 8500 9135; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b170.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s170-$F.png 2>> /tmp/b170.log
done
echo ALLDONE >> /tmp/b170.log
