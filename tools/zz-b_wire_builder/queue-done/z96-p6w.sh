cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t4 || { echo "EXIT p6w-stop(could not check the join out) 1 $(date -u)" >> /tmp/r10/j18.log; exit 1; }
L=/tmp/r10/j18.log; R=/tmp/r10/p6; H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p6w-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
s=$(date +%s); rm -rf /tmp/fl/p6d/wr4; timeout 1200 node tools/scene-frames.mjs --scene fight --film-frames 12380,12400,12420,12440,12458,12464,12476,12488,12492,12505,12517,12520,12533,12546,12550,12570,12590,12604,12617,12630,12636,12649,12663 --out /tmp/fl/p6d/wr4 > $R/p6w-wr.txt 2>&1; r=$?
eq=0; for f in /tmp/fl/p6d/wr3/*.png; do b=$(basename $f); [ -f /tmp/fl/p6d/wr4/$b ] && [ "$(md5sum < $f)" = "$(md5sum < /tmp/fl/p6d/wr4/$b)" ] && eq=$((eq+1)); done
echo "EXIT p6w-wreck-draw(the PUSHED pass 6 join $H, the wreck's 23 frames in the same order and one batch as on fb1a5b99: 23 asked, $(ls /tmp/fl/p6d/wr4/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p6w-wr.txt); equal by md5 to the fb1a5b99 pictures $eq of 23) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/p6w-vtw.txt 2>&1; r=$?
echo "EXIT p6w-tests-wreck(join $H, the wreck's test file alone: $(sed 's/\x1b\[[0-9;]*m//g' $R/p6w-vtw.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); rm -rf /tmp/fl/p6d/rv2; timeout 600 node tools/scene-frames.mjs --scene fight --film-frames 9947 --tier review --out /tmp/fl/p6d/rv2 > $R/p6w-rv.txt 2>&1; r=$?
echo "EXIT p6w-review-9947(join $H at the review tier, 8 moments a frame: film 9947; $(ls /tmp/fl/p6d/rv2/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p6w-rv.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p6w-status(tree on $(git rev-parse --abbrev-ref HEAD) $H, status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
