mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/c8s-j15
seqr 10176 10176 1 /tmp/j15.log; mvout T10
touch /tmp/t10a.done
seqr 10248 10248 1 /tmp/j15.log; mvout T10
touch /tmp/t10.done
