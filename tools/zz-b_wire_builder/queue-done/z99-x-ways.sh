L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7x
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts"
F=9289,9460,9860,10546,10575,11061,12564,12590,12700
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p6-t4 || { echo "EXIT p7x-stop(could not check the join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7x-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; exit 1; }
rm -rf $D /tmp/fl/p7x-g; mkdir -p $D
for w in r one; do
  clean p7-way-$w || { echo "EXIT p7x-stop(could not check way $w out) 1 $(date -u)" >> $L; exit 1; }
  H=$(git rev-parse --short=8 HEAD)
  s=$(date +%s); npx tsc --noEmit > $R/p7x-$w-tsc.txt 2>&1; r=$?
  echo "EXIT p7x-$w-tsc(SCRATCH WAY $w $H, local: 8f3e2c5f plus the fight builder's and acting's heads of that way as files; $(grep -c 'error TS' $R/p7x-$w-tsc.txt) errors) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
  s=$(date +%s); timeout 900 npx vitest run $T > $R/p7x-$w-vt.txt 2>&1; r=$?
  echo "EXIT p7x-$w-tests(scratch way $w $H, 16 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7x-$w-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7x-$w-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for w in p6 r one; do
  case $w in p6) b=p6-t4;; *) b=p7-way-$w;; esac
  clean $b || { echo "EXIT p7x-stop(could not check $b out) 1 $(date -u)" >> $L; exit 1; }
  H=$(git rev-parse --short=8 HEAD)
  s=$(date +%s); timeout 1200 node tools/scene-frames.mjs --scene fight --film-frames $F --out $D/$w > $R/p7x-$w-new.txt 2>&1; r=$?
  echo "EXIT p7x-$w-frames(way $w $H, draft tier: 9 frames asked (six contact frames, the heave on 12564 and 12590, 12700 of 54.4), $(ls $D/$w/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7x-$w-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
for w in r one; do
  clean p7-way-$w || { echo "EXIT p7x-stop(could not check way $w out) 1 $(date -u)" >> $L; exit 1; }
  H=$(git rev-parse --short=8 HEAD)
  for f in 12833 12834 13133 12832; do
    s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7x-g/$w/$f > $R/p7x-$w-gate-$f.txt 2>&1; r=$?
    echo "EXIT p7x-$w-gate-$f(scratch way $w $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7x-g/$w/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
  done
done
clean p6-t4
echo "EXIT p7x-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
