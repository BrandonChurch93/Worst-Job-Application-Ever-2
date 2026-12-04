cd /tmp/c8s-ring
: > /tmp/b129.log
for f in src/arena/ground.ts src/arena/lava/under.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 8300 8500 9700; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b129.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s129-$F.png
done
echo ALLDONE >> /tmp/b129.log
