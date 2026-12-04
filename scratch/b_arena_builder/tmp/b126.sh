cd /tmp/c8s-ring
: > /tmp/b126.log
for f in src/arena/ground.ts src/arena/lava/under.ts src/arena/lava/fire.ts src/arena/lava/bar.ts; do cp /home/user/workspace/wjae/$f $f; done
for F in 9880 9700 9945 9620; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b126.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s126-$F.png
done
echo ALLDONE >> /tmp/b126.log
