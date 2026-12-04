cd /tmp/c8s-ring
for f in src/arena/ground.ts src/arena/lava/under.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b157.log
for F in 9050 8300; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b157.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s157-$F.png 2>> /tmp/b157.log
done
echo ALLDONE >> /tmp/b157.log
