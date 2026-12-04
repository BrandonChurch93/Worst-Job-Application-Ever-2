until grep -q ALLDONE /tmp/b185.log; do sleep 3; done
cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b196.log
for F in 8783 8762 8790 8755 8769 8776; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b196.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s196-$F.png 2>> /tmp/b196.log
done
echo ALLDONE >> /tmp/b196.log
