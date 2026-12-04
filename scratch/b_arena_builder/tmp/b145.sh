cd /tmp/c8s-ring
: > /tmp/b145.log
for f in src/arena/lava/index.ts src/arena/lava/fire.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9640 9135; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b145.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s145-$F.png 2>> /tmp/b145.log
done
echo ALLDONE >> /tmp/b145.log
