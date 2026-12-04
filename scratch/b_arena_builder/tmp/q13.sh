mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
until [ -f /tmp/q12.done ]; do sleep 4; done
cd /tmp/lamp
for f in 8497 8475 8515 8437 8452 8560 8620 8330 8400 8680; do seqr $f $f 1 /tmp/lamp.log; mvout Lf; touch /tmp/q13.$f; done
touch /tmp/q13.done
