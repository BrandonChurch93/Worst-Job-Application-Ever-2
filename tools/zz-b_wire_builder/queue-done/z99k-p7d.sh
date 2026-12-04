L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7d
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-j4z || { echo "EXIT p7d-stop(could not check the join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7d-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D; mkdir -p $D
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 10148,10154 --tier review --out $D/rv > $R/p7d-rv.txt 2>&1; r=$?
echo "EXIT p7d-rv(pass 7 join $(git rev-parse --short=8 HEAD), REVIEW tier, 8 moments a frame: film 10148, 10154 asked, $(ls $D/rv/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7d-rv.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 10148,10154 --out $D/dr > $R/p7d-dr.txt 2>&1; r=$?
echo "EXIT p7d-dr(pass 7 join $(git rev-parse --short=8 HEAD), DRAFT tier, 2 moments a frame: film 10148, 10154 asked, $(ls $D/dr/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7d-dr.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7d-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
