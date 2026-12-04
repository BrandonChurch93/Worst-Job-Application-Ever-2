L=/tmp/r10/j18.log; R=/tmp/r10/fx; O=/tmp/fl/fixed
cd /tmp/dr || exit 1
[ "$(git rev-parse --short=8 HEAD)" = 940b6514 ] || { echo "STOP fx1: /tmp/dr is not 940b6514 $(date -u)" >> $L; exit 1; }
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json
[ "$(md5sum < src/film-order.json | cut -c1-8)" = 8c0d9379 ] || { echo "STOP fx1: settings $(date -u)" >> $L; exit 1; }
cp /tmp/sf-x/scratch-frames.mjs /tmp/sf-x/lens.mjs .
s=$(date +%s); npx vite build > $R/build.txt 2>&1; r=$?
echo "EXIT fx1-build(vite build of 940b6514 with Thursday's settings drawn by wiring) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; [ $r = 0 ] || exit 1
F=12595,12645,12695,12745,12795,12845,12894,12897,12925,12955
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames $F --out $O --format preview --tier draft > $R/draw.txt 2>&1; r=$?
echo "EXIT fx1-draw(played $F of Thursday's film, draft, 960x540, one session, $(ls $O/*.png 2>/dev/null | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); timeout 600 node lens.mjs --frames $F > $R/lens.txt 2> $R/lens.err; r=$?
echo "EXIT fx1-lens(filmState of the same frames, $(wc -l < $R/lens.txt) lines) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout src/film-order.json; rm -f scratch-frames.mjs lens.mjs
echo "EXIT fx1-restored(switch file $(md5sum < src/film-order.json | cut -c1-8), status lines $(git status --short | wc -l)) 0 $(date -u)" >> $L
