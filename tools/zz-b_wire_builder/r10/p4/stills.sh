L=/tmp/r10/j18.log; R=/tmp/r10/p4; T=p4s
rm -rf /tmp/fl/$T
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT $T-stop(the join's tree is not clean) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
for p in 27.2+ 39.2 40.3 49.3; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --out /tmp/fl/$T/$p > $R/$T-$p.txt 2>&1; r=$?
P=$(ls /tmp/fl/$T/$p/*.png 2>/dev/null | head -1)
echo "EXIT $T-$p(join $H, bare on as committed: place $p, picture $(basename "$P"), md5 $(md5sum < "$P" | cut -c1-32)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
p=49.3
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --from $p --to $p --step 1 --tier review --out /tmp/fl/$T/review-$p > $R/$T-review-$p.txt 2>&1; r=$?
P=$(ls /tmp/fl/$T/review-$p/*.png 2>/dev/null | head -1)
echo "EXIT $T-review-$p(join $H, bare on, tier review: place $p, picture $(basename "$P"), md5 $(md5sum < "$P" | cut -c1-32)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT $T-status(join $(git rev-parse --short=8 HEAD), tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee) 0 $(date -u)" >> $L
