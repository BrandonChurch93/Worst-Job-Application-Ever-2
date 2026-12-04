L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7w
cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p7-w1 || { echo "EXIT p7w-stop(could not check the trial out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7w-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
rm -rf $D /tmp/fl/p7w-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7w-tsc.txt 2>&1; r=$?
echo "EXIT p7w-tsc(LOCAL TRIAL $H, not pushed: the wreck's ccfa9af0, three files, laid on the pass 6 join 8f3e2c5f; $(grep -c 'error TS' $R/p7w-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/p7w-vtw.txt 2>&1; r=$?
echo "EXIT p7w-tests-wreck(trial $H, the wreck's test file alone: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7w-vtw.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 1200 node tools/scene-frames.mjs --scene fight --film-frames 12464,12476,12488,12492,12505,12517,12520,12533,12546,12550,12570,12590,12604,12617,12630,12636,12649,12663 --out $D/new > $R/p7w-new.txt 2>&1; r=$?
echo "EXIT p7w-new(trial $H, the wreck's ccfa9af0 on the pass 6 join, draft tier: 18 frames asked, $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7w-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7w-g/$f > $R/p7w-gate-$f.txt 2>&1; r=$?
echo "EXIT p7w-gate-$f(trial $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7w-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q p6-t4
echo "EXIT p7w-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
