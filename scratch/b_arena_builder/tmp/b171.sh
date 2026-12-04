cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b171.log
for F in 8500 8700 8900; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b171.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s171-$F.png 2>> /tmp/b171.log
done
echo ALLDONE >> /tmp/b171.log
