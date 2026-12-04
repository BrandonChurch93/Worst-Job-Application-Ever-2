cd /tmp/c8s-ring
for f in src/arena/ground.ts src/arena/lava/under.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b156.log
for F in 8400 8500; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b156.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s156-$F.png 2>> /tmp/b156.log
done
echo ALLDONE >> /tmp/b156.log
