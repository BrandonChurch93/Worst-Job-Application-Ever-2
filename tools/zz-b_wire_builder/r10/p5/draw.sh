L=/tmp/r10/j18.log; R=/tmp/r10/p5
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p5d-stop(tree not clean) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p5d-stop(disk under 850 MB) 1 $(date -u)" >> $L; exit 1; }
FB=9388,9400,9404,9519,9547,9576,9580,9584,9587,9590,9595,9633,9747,9752,9761,9767,9776,9786,9919,9933,9947,9975,9976,10004,10019,10029,10033,10133,10140,10144,10147,10176,10183,10190,10193,10197,10201,10204
WR=9060,9076,9090,9119,9176,9589,9594,9601,12604,12605,12608,12611,12617,12623,12629,12634,12648,12659,12662,12677,12691,12705,12719,12722
rm -rf /tmp/fl/p5d; mkdir -p /tmp/fl/p5d
git checkout -q p5-fb || exit 1
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $FB --out /tmp/fl/p5d/fb > $R/fb.txt 2>&1; r=$?
echo "EXIT p5d-fb(fight builder's six files on adead8bf, head $(git rev-parse --short=8 HEAD): 38 frames asked, $(ls /tmp/fl/p5d/fb/*.png 2>/dev/null | wc -l) drawn) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout -q p5-wr || exit 1
s=$(date +%s); npx tsc --noEmit > $R/wr-tsc.txt 2>&1; r=$?
echo "EXIT p5d-wr-tsc(wreck 89bcfcba on adead8bf, head $(git rev-parse --short=8 HEAD), $(grep -c 'error TS' $R/wr-tsc.txt) errors) $r $(date -u)" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8w-fight-wreck-kit.test.ts > $R/wr-vt.txt 2>&1; r=$?
echo "EXIT p5d-wr-test(the wreck's test file: $(sed 's/\x1b\[[0-9;]*m//g' $R/wr-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p5d/wg/$f > $R/wr-gate-$f.txt 2>&1; r=$?
echo "EXIT p5d-wr-gate-$f(wreck trial $(git rev-parse --short=8 HEAD): the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p5d/wg/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $WR --out /tmp/fl/p5d/wr > $R/wr.txt 2>&1; r=$?
echo "EXIT p5d-wr(wreck 89bcfcba on adead8bf: 24 frames asked, $(ls /tmp/fl/p5d/wr/*.png 2>/dev/null | wc -l) drawn) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout -q p4-join || exit 1
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $FB,$WR --out /tmp/fl/p5d/p4 > $R/p4.txt 2>&1; r=$?
echo "EXIT p5d-p4(pass 4's join adead8bf, the same 62 frames for the side by side: $(ls /tmp/fl/p5d/p4/*.png 2>/dev/null | wc -l) drawn) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p5d-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
