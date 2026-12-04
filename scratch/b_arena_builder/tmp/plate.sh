until [ -f /tmp/lamp2.done ]; do sleep 4; done
mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/plate
for f in 7668 7664 7666 7672 7670 7674 7660 7644 7700; do seqr $f $f 1 /tmp/plate.log; mvout Pa; done
touch /tmp/plate.a
sed -i 's/^export const crackTailsOn = (filmFrame: number | null, cracksShown: boolean): boolean => filmFrame !== null \&\& cracksShown$/export const crackTailsOn = (filmFrame: number | null, cracksShown: boolean): boolean => false \&\& filmFrame !== null \&\& cracksShown \/\/ TESTLINE/' src/arena/ground.ts
grep -c TESTLINE src/arena/ground.ts > /tmp/plate.sed
for f in 7668 7664 7672 7644 7700; do seqr $f $f 1 /tmp/plate.log; mvout Pb; done
cp /home/user/workspace/wjae/src/arena/ground.ts src/arena/ground.ts
touch /tmp/plate.done
