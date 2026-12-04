until [ -f /tmp/j15big.done ]; do sleep 4; done
mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/pv15
for f in 10370 10250 10310 10046; do seqr $f $f 1 /tmp/pv15.log; mvout Jn; done
seqr 10060 10062 1 /tmp/pv15.log; mvout Jn
touch /tmp/j15c.done
