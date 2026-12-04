cd /tmp/c8s-ring
: > /tmp/b125.log
for f in src/arena/ground.ts src/arena/lava/under.ts src/arena/lava/fire.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9880 9700 9945; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b125.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s125-$F.png
done
echo ALLDONE >> /tmp/b125.log
