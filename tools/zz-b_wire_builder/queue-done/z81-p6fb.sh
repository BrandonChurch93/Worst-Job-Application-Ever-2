L=/tmp/r10/j18.log; R=/tmp/r10/p6
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p6fb-stop(tree not clean) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p6fb-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
git checkout -q p6-fb || exit 1
H=$(git rev-parse --short=8 HEAD)
FB=8376,8382,8396,8408,8416,8424,8436,8444,8448,8456,8464,8476,8492,8504,8512,8524,8532,8548
s=$(date +%s); npx tsc --noEmit > $R/fb-tsc.txt 2>&1; r=$?
echo "EXIT p6fb-tsc(fight builder 9494f9ed, his three files on the pass 5 join 0811367c, trial head $H, $(grep -c 'error TS' $R/fb-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8s-fight-hero.test.ts > $R/fb-vt.txt 2>&1; r=$?
echo "EXIT p6fb-test(trial $H, tests/c8s-fight-hero.test.ts: $(sed 's/\x1b\[[0-9;]*m//g' $R/fb-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -rf /tmp/fl/p6d/fb; mkdir -p /tmp/fl/p6d
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $FB --out /tmp/fl/p6d/fb > $R/fb.txt 2>&1; r=$?
echo "EXIT p6fb-draw(trial $H: 18 frames asked, $(ls /tmp/fl/p6d/fb/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci 'error' $R/fb.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout -q p5-join
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $FB --out /tmp/fl/p6d/p5 > $R/fb-p5.txt 2>&1; r=$?
echo "EXIT p6fb-p5(the pass 5 join 0811367c, the same 18 frames for the side by side: $(ls /tmp/fl/p6d/p5/*.png 2>/dev/null | wc -l) drawn) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT p6fb-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
