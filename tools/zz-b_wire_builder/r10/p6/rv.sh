cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t4 || { echo "EXIT p6r-stop(could not check the join out) 1 $(date -u)" >> /tmp/r10/j18.log; exit 1; }
L=/tmp/r10/j18.log; R=/tmp/r10/p6; H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p6r-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
s=$(date +%s); rm -rf /tmp/fl/p6d/rv; timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames 8829,8837,8847,8869,8875,12748,12805,12812 --tier review --out /tmp/fl/p6d/rv > $R/p6r.txt 2>&1; r=$?
echo "EXIT p6r-draw(pass 6 join $H at the review tier, 8 moments a frame: 8 frames asked, film 8829, 8837, 8847, 8869, 8875, 12748, 12805, 12812; $(ls /tmp/fl/p6d/rv/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p6r.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p6r-status(tree on $(git rev-parse --abbrev-ref HEAD) $H, status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
