L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7s3
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-s3 || { echo "EXIT p7s3-stop(could not check the trial out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7s3-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7s3-tsc.txt 2>&1; r=$?
echo "EXIT p7s3-tsc(trial $H, local, never pushed: the camera's 272630b3 and the sky's second head 9c6c9a48 laid as files on the pass 7 join a5f58cf2; $(grep -c 'error TS' $R/p7s3-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 300 npx vitest run tests/fight-tears.test.ts tests/fight-sky.test.ts > $R/p7s3-vt.txt 2>&1; echo "EXIT p7s3-tests(trial $H, the sky's two test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7s3-vt.txt | grep -E "^ +(Test Files|Tests) " | tr -s " " | tr "\n" ";")) $? $(date -u)" >> $L; s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12404,12472,12500,12512,12528,12536 --out $D/new > $R/p7s3-new.txt 2>&1; r=$?
echo "EXIT p7s3-new(trial $H, draft tier: the sky's six 12404, 12472, 12500, 12512, 12528, 12536 asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7s3-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
clean p6-t4
echo "EXIT p7s3-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
