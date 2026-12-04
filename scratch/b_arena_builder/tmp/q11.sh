mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
until [ -f /tmp/q10.done ]; do sleep 2; done
pkill -f "sh /tmp/q10.sh"; pkill -f "sh /tmp/full7.sh"
until ! pgrep -f "tools/seq.mjs" >/dev/null; do sleep 3; done
cd /tmp/c8s-j15; mvout On
cd /tmp/lamp
for f in 8251 8253 8256 8260 8264 8272; do seqr $f $f 1 /tmp/slam.log; mvout Sf; done
touch /tmp/q11.done
rm -f /tmp/q7.x /tmp/q7.b /tmp/q7.c /tmp/q7.done /tmp/q7.sed
sed -i '/TESTLINE/d' /tmp/c8s-j15/src/arena/index.ts
sh /tmp/full7.sh
