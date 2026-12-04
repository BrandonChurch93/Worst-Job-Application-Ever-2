cd /tmp/c8s-j15
rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json
npm run -s seq -- --first 10046 --last 10370 --step 12 --tier draft --format hd --force >> /tmp/j15.log 2>&1
for f in out/work/seq/frame-0*-hd-draft.png; do n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-On.png; done
touch /tmp/j15on.done
cd /tmp/pv15
rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json
npm run -s seq -- --first 10046 --last 10370 --step 12 --tier draft --format hd --force >> /tmp/pv15.log 2>&1
for f in out/work/seq/frame-0*-hd-draft.png; do n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-Jn.png; done
touch /tmp/j15big.done
