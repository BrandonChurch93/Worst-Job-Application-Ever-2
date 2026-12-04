cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b185.log
for F in $FRAMES; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b185.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s$TAG-$F.png 2>> /tmp/b185.log
done
echo ALLDONE >> /tmp/b185.log
