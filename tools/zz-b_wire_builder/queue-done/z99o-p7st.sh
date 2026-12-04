L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7st
cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p7-j4z || { echo "EXIT p7st-stop(could not check the pass 7 join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7st-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
rm -rf $D; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames 12194,12197,12199,12200,12201,12203,12206,12146,12147,12261,12262 --tier review --out $D/rv > $R/p7st-rv.txt 2>&1; r=$?
echo "EXIT p7st-rv(pass 7 join $H, REVIEW tier, 8 moments a frame, one run in this order: 12194, 12197, 12199, 12200, 12201, 12203, 12206, then the cuts 12146, 12147, 12261, 12262: 11 asked, $(ls $D/rv/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7st-rv.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q p6-t4
echo "EXIT p7st-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
