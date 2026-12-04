L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7k
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-sk1 || { echo "EXIT p7k-stop(could not check the trial out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7k-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7k-tsc.txt 2>&1; r=$?
echo "EXIT p7k-tsc(LOCAL TRIAL $H, not pushed: the sky's 3f2bd283 (two files) and the camera's 8991ee3d (one file) laid on the pass 6 join 8f3e2c5f; $(grep -c 'error TS' $R/p7k-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/fight-tears.test.ts tests/fight-sky.test.ts > $R/p7k-vt.txt 2>&1; r=$?
echo "EXIT p7k-tests(trial $H, the sky's two test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7k-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12463,12472,12491,12498,12528 --out $D/new > $R/p7k-new.txt 2>&1; r=$?
echo "EXIT p7k-new(trial $H, the sky's 3f2bd283 with the camera's 8991ee3d on the pass 6 join, draft tier: 5 frames asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7k-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7k-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
