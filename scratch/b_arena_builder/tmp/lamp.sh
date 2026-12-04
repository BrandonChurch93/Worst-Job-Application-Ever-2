mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/lamp
for f in 8515 8475 8437; do seqr $f $f 1 /tmp/lamp.log; mvout Lb; done
touch /tmp/lamp.a
sed -i 's/bounce: { power: 0.21, reach: 300, within: 320, z: 9, toward: 15,/bounce: { power: 0.21, reach: 300, within: 320, z: -12, toward: 15,/' src/arena/lava/index.ts
grep -c "z: -12, toward: 15" src/arena/lava/index.ts > /tmp/lamp.sed
for f in 8515 8475 8437; do seqr $f $f 1 /tmp/lamp.log; mvout La; done
touch /tmp/lamp.done
