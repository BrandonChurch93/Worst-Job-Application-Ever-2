cd /tmp/c8s-ring
: > /tmp/b141.log
for f in src/arena/lava/index.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9640 9135; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b141.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s141-$F.png 2>> /tmp/b141.log
done
echo ALLDONE >> /tmp/b141.log
