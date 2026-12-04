L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7s2
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-s2 || { echo "EXIT p7s2-stop(could not check the trial out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7s2-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7s2-tsc.txt 2>&1; r=$?
echo "EXIT p7s2-tsc(trial $H, local, never pushed: the camera's second head 272630b3 laid as files on the pass 7 join a5f58cf2; $(grep -c 'error TS' $R/p7s2-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12463,12472,12491,12498,12528 --out $D/new > $R/p7s2-new.txt 2>&1; r=$?
echo "EXIT p7s2-new(trial $H, draft tier: the sky's five 12463, 12472, 12491, 12498, 12528 asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7s2-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p7-j4z
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 10196 --tier review --out $D/rv > $R/p7s2-rv.txt 2>&1; r=$?
echo "EXIT p7s2-rv(pass 7 join $(git rev-parse --short=8 HEAD), REVIEW tier: film 10196 asked, $(ls $D/rv/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7s2-rv.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12310,12324 --out $D/p6 > $R/p7s2-p6.txt 2>&1; r=$?
echo "EXIT p7s2-p6(pass 6 join $(git rev-parse --short=8 HEAD), draft tier: film 12310, 12324 asked, $(ls $D/p6/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7s2-p6.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7s2-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
