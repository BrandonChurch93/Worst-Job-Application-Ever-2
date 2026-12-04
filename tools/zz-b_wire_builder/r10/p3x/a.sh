L=/tmp/r10/j18.log; R=/tmp/r10/p3x
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD)
for p in 23.2 23.3; do
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/p3x/p$p > $R/pic-$p.txt 2>&1; r=$?
echo "EXIT p3x-picture-$p(prepared join $H, Thursday's scored settings, one picture of $p: $(ls /tmp/fl/p3x/p$p/*.png 2>/dev/null | wc -l) drawn, $(grep 'drew' $R/pic-$p.txt | tail -1 | sed 's/scene-frames: //'); page errors $(grep -ci 'TypeError\|is not a function' $R/pic-$p.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT p3x-done(two stills) 0 $(date -u)" >> $L
