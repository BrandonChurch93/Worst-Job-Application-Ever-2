mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/lamp
for f in 8497 8452 8330 8400 8560 8620 8680; do seqr $f $f 1 /tmp/lamp.log; mvout La; done
sed -i 's/bounce: { power: 0.21, reach: 300, within: 320, z: -12, toward: 15,/bounce: { power: 0.21, reach: 300, within: 320, z: 9, toward: 15,/' src/arena/lava/index.ts
for f in 8497 8452 8560 8620; do seqr $f $f 1 /tmp/lamp.log; mvout Lb; done
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
touch /tmp/lamp2.done
