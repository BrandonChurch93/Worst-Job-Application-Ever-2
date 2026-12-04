L=/tmp/r10/j18.log; R=/tmp/r10/p6
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT p6fd-stop(tree not clean) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p6fd-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
git checkout -q p6-fb3 || exit 1
H=$(git rev-parse --short=8 HEAD)
FB=8722,8741,8757,8799,8808,8816,8829,8837,8847,8869,8875,8884,8895,8932,8964,8986,8996,9000,9010,9018
s=$(date +%s); npx tsc --noEmit > $R/fd-tsc.txt 2>&1; r=$?
echo "EXIT p6fd-tsc(fight builder 91ddaa74, his three files on the pass 5 join 0811367c, trial head $H, $(grep -c 'error TS' $R/fd-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 npx vitest run tests/c8s-fight-hero.test.ts > $R/fd-vt.txt 2>&1; r=$?
echo "EXIT p6fd-test(trial $H, tests/c8s-fight-hero.test.ts: $(sed 's/\x1b\[[0-9;]*m//g' $R/fd-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
rm -rf /tmp/fl/p6d/fd; mkdir -p /tmp/fl/p6d
s=$(date +%s); timeout 1500 node tools/scene-frames.mjs --scene fight --film-frames $FB --out /tmp/fl/p6d/fd > $R/fd.txt 2>&1; r=$?
echo "EXIT p6fd-draw(trial $H: 20 frames asked, $(ls /tmp/fl/p6d/fd/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci 'error' $R/fd.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout -q p5-join
echo "EXIT p6fd-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
