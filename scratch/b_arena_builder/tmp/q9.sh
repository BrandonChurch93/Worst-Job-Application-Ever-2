mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/lamp
touch /tmp/q9.x
for f in 8231 8236 8240 8244 8248 8251 8253 8258 8264 8272 8284 8300; do seqr $f $f 1 /tmp/slam.log; mvout Sn; done
touch /tmp/q9.done
