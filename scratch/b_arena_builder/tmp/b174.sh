cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b174.log
for F in 8500 8400 8300; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b174.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s174-$F.png 2>> /tmp/b174.log
done
echo ALLDONE >> /tmp/b174.log
