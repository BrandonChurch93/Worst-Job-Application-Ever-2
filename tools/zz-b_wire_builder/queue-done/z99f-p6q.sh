L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p6d
cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t4 || { echo "EXIT p6q-stop(could not check the join out) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p6q-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
s=$(date +%s); rm -rf $D/rv3; timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 9946,9947,9948 --tier review --out $D/rv3 > $R/p6q-rv.txt 2>&1; r=$?
echo "EXIT p6q-review(pass 6 join $H at the review tier, 8 moments a frame: film 9946, 9947, 9948; $(ls $D/rv3/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p6q-rv.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); rm -rf $D/fin; timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 9947 --tier final --out $D/fin > $R/p6q-fin.txt 2>&1; r=$?
echo "EXIT p6q-final(pass 6 join $H at the FINAL tier, 24 moments a frame, a proof still only, no render: film 9947; $(ls $D/fin/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p6q-fin.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p6q-status(tree on $(git rev-parse --abbrev-ref HEAD) $H, status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
