L=/tmp/r10/j18.log; R=/tmp/r10/p97s; mkdir -p $R
rm -rf /tmp/fl/p97s
cd /tmp/pbc || exit 1
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
[ -z "$(git status --short)" ] || { echo "EXIT p97s-stop(the base tree is not clean) 1 $(date -u)" >> $L; exit 1; }
git checkout -q lay97s || { echo "EXIT p97s-stop(could not check lay97s out) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p97s-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; git checkout -q lay96; exit 1; }
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT p97s-tsc(four switch names on 31a17d17, one commit of wiring's, src/scenes/pinball/switches.ts $(md5sum < src/scenes/pinball/switches.ts | cut -c1-8) alone: holdShove, holdPress, houseGrit, lampsRunDown, each true; $H, $(grep -c 'error TS' $R/tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run tests/wire-scene-place.test.ts tests/wire-film-clock-sets.test.ts $(ls tests/*pinball*.test.ts | tr "\n" " ") > $R/vt.txt 2>&1; r=$?
echo "EXIT p97s-tests(pinball $H, every pinball test file and two wire files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT p97s-list($H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/p97s/on$1 > $R/on-$1.txt 2>&1; r=$?
echo "EXIT p97s-on-$1($H, pinball on: the film's $N, which is Thursday's $1, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/p97s/on$1/*.png | head -1) | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for N in 3716 3906 4157; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out /tmp/fl/p97s/sc$N > $R/sc-$N.txt 2>&1; r=$?
echo "EXIT p97s-scene-$N($H, pinball on: the film's $N of the scene, alone on a fresh page; sha256 $(sha256sum < $(ls /tmp/fl/p97s/sc$N/*.png | head -1) | cut -c1-16); on 31a17d17 at 14:59 UTC, drawn in a batch of 15, $(sha256sum < $(ls /tmp/fl/p96x/scene/*$N.png | head -1) | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
rm -f scratch-frames.mjs; git checkout -q src/film-order.json
echo "EXIT p97s-status(tree status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f, head $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
