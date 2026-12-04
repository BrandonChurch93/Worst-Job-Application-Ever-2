L=/tmp/r10/j18.log; R=/tmp/r10/p3x; T=p3s
cd /tmp/jn || exit 1
H=$(git rev-parse --short=8 HEAD)
rm -rf /tmp/fl/p3s
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12832 --out /tmp/fl/p3s/g12832 > $R/$T-12832.txt 2>&1; r=$?
echo "EXIT $T-film-12832(pushed join $H, the fight scene on: the film's 12832 alone on a fresh page; sha256 $(sha256sum < /tmp/fl/p3s/g12832/f012832.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for p in 27.2+ 39.2 40.3 49.3 53.1 35.1 36.1 52.1 52.4 53.2 54.1 55.4; do
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/p3s/p$p > $R/$T-pic-$p.txt 2>&1; r=$?
echo "EXIT $T-picture-$p(pushed join $H, Thursday's scored settings, one picture of $p: $(ls /tmp/fl/p3s/p$p/*.png 2>/dev/null | wc -l) drawn, $(grep 'drew' $R/$T-pic-$p.txt | tail -1 | sed 's/scene-frames: //'); page errors $(grep -ci 'TypeError\|is not a function\|pageerror' $R/$T-pic-$p.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT $T-done(join $H, tree status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
