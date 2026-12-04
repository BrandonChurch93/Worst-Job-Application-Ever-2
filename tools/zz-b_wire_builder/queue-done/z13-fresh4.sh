L=/tmp/r10/j18.log; F=/tmp/fresh; R=/tmp/r10/fresh
avail() { df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9; }
[ -d $F/wjae/node_modules ] && [ "$(md5sum < $F/wjae/src/film-order.json | cut -c1-8)" = 8c0d9379 ] || { echo "STOP fresh4: the fresh folder is not ready $(date -u)" >> $L; exit 1; }
[ "$(avail)" -lt 3000 ] && { echo "STOP fresh4 disk $(avail) $(date -u)" >> $L; exit 9; }
cd $F/wjae
( while [ -d $F ]; do free -m | awk 'NR==2 {print $3}'; sleep 3; done > $R/mem-used2.txt ) &
s=$(date +%s); npx tsc --noEmit > $R/tsc.txt 2>&1; r=$?
echo "EXIT fresh-tsc(npx tsc --noEmit on 940b6514 with Thursday's settings file laid, $(wc -l < $R/tsc.txt) lines of output) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
s=$(date +%s); npx vite build > $R/build2.txt 2>&1; r=$?
echo "EXIT fresh-build2(npx vite build) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; [ $r = 0 ] || exit 1
span() { tag=$1; a=$2; b=$3; s=$(date +%s); timeout 420 node scratch-frames.mjs --frames $(seq -s, $a 6 $b) --out $F/$tag --format preview --tier draft > $R/draw-$tag.txt 2>&1; r=$?
  n=$(ls $F/$tag/*.png 2>/dev/null | wc -l); echo "EXIT fresh-draw-$tag(played $a to $b every sixth frame, draft, one session, cut off at 420 s if not done, $n pictures written, $(du -sm $F/$tag | cut -f1) MB) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; }
span fight2 9000 9594
span pinball2 4800 5094
s=$(date +%s); node scratch-frames.mjs --frames 9300 --out $F/one --format preview --tier draft > $R/draw-one.txt 2>&1; r=$?
echo "EXIT fresh-draw-one(played 9300 alone, a fresh session; sha256 $(sha256sum < $F/one/f009300.png | cut -c1-16) against $(sha256sum < $F/fight2/f009300.png | cut -c1-16) drawn inside the span) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT fresh-whole2(folder $(du -sm $F | cut -f1) MB, most memory in use on the machine $(sort -n $R/mem-used2.txt | tail -1) MB, least $(sort -n $R/mem-used2.txt | head -1) MB, of $(free -m | awk 'NR==2 {print $2}') MB, $(nproc) cores) 0 $(date -u)" >> $L
rm -rf $F
echo "EXIT fresh-removed2(the fresh folder is deleted) $? $(date -u)" >> $L
