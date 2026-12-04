L=/tmp/r10/j18.log; R=/tmp/r10/p6; D=/tmp/fl/p7j4
T="tests/wire-scene-place.test.ts tests/wire-scene-fight.test.ts tests/wire-scene-fight-on.test.ts tests/wire-scene-pinball.test.ts tests/wire-scene-pinball-on.test.ts tests/wire-film-clock-sets.test.ts tests/c8s-fight-clock.test.ts tests/bosslook-states.test.ts tests/hero-cells.test.ts tests/hero-state.test.ts tests/fight-sky.test.ts tests/fight-tears.test.ts tests/fight-words.test.ts tests/c8s-fight-hero.test.ts tests/b-finish.test.ts tests/b-finish-plain.test.ts tests/b-shell-screen-words.test.ts tests/c8w-fight-wreck-kit.test.ts"
FF=12547,12555,12562,12590
clean() { rm -f scratch-frames.mjs; git checkout -q src/film-order.json; [ -z "$(git status --short)" ] && git checkout -q $1; }
cd /tmp/jn && clean p7-j4z || { echo "EXIT p7j4-stop(could not check the join out) 1 $(date -u)" >> $L; exit 1; }
[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "EXIT p7j4-stop(disk under 850 MB: TESTED, NOT DRAWN) 1 $(date -u)" >> $L; clean p6-t4; exit 1; }
rm -rf $D /tmp/fl/p7j4-g; mkdir -p $D; H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); npx tsc --noEmit > $R/p7j4-tsc.txt 2>&1; r=$?
echo "EXIT p7j4-tsc(PASS 7 JOIN $H, local, not pushed: finish b6ffa8d4, arena 9a64c14b, wreck ccfa9af0, boss-look 4d9ae2ef, camera e8128c76, boss f33797f3, sky 3f2bd283 as files on 8f3e2c5f; TEAR.on, KICK.on, EYE_OUT.on true; then acting R 2dbf8d71 and fight c2629898 last; $(grep -c 'error TS' $R/p7j4-tsc.txt) errors: $(grep 'error TS' $R/p7j4-tsc.txt | head -4 | cut -c1-160 | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 900 npx vitest run $T > $R/p7j4-vt.txt 2>&1; r=$?
echo "EXIT p7j4-tests(join $H, 18 test files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7j4-vt.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';') red files: $(sed 's/\x1b\[[0-9;]*m//g' $R/p7j4-vt.txt | grep -E '^ *(❯|FAIL) +tests/[a-z0-9-]+\.test\.ts' | grep -o 'tests/[a-z0-9-]*\.test\.ts' | sort -u | tr '\n' ' ')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/p7j4-g/$f > $R/p7j4-gate-$f.txt 2>&1; r=$?
echo "EXIT p7j4-gate-$f(join $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/p7j4-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames 12310,12312,12316,12318,12319,12320,12321,12322,12323,12324,10190,10196,10202,10203,12528,12547,12562,12590,12700 --out $D/new > $R/p7j4-new.txt 2>&1; r=$?
echo "EXIT p7j4-new(join $H, draft tier: 19 frames asked (the eye and the kick 12310 to 12324; the cap 10190, 10196, 10202, 10203; 12528, 12547, 12562, 12590, 12700), $(ls $D/new/*.png 2>/dev/null | wc -l) drawn; errors in the log $(grep -ci "error" $R/p7j4-new.txt)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
clean p6-t4
echo "EXIT p7j4-status(tree on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want 4da0dcee, disk $(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' ')) 0 $(date -u)" >> $L
