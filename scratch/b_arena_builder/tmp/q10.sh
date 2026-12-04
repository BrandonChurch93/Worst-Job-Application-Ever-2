mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
until [ -f /tmp/q9.done ]; do sleep 4; done
cd /tmp/c8s-j15; seqr 10166 10166 1 /tmp/j15.log; mvout On
cd /tmp/pv15; seqr 10166 10166 1 /tmp/pv15.log; mvout Jn
touch /tmp/q10.done
rm -f /tmp/q7.x /tmp/q7.b /tmp/q7.c /tmp/q7.done /tmp/q7.sed
sh /tmp/full7.sh
