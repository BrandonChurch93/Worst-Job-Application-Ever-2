L=/tmp/r10/j18.log; R=/tmp/r10/pb4
rm -rf /tmp/fl/pb4a
cd /tmp/dr || exit 1
[ -e assets-full ] && { echo "EXIT pb4-stop(the old tree already has assets-full) 1 $(date -u)" >> $L; exit 1; }
ln -s /tmp/sf/assets-full assets-full
cp /tmp/r10/sw/seven-wait-email-tempo.json src/film-order.json; cp /tmp/sf-x/scratch-frames.mjs .
s=$(date +%s); timeout 900 node scratch-frames.mjs --frames 5290 --out /tmp/fl/pb4a --format preview --tier draft > $R/a.txt 2>&1; r=$?
echo "EXIT pb4-old-with-pictures(the OLD tree 940b6514 with the table's picture folder assets-full linked in, Thursday's settings: played 5290 alone and first; sha256 $(sha256sum < /tmp/fl/pb4a/f005290.png | cut -c1-16); without the folder f71d3627d2b68f21; the scene tree 21275b473f85328a) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
git checkout src/film-order.json; rm -f scratch-frames.mjs assets-full
echo "EXIT pb4-status(old tree status lines $(git status --short | wc -l) want 0, head $(git rev-parse --short=8 HEAD)) 0 $(date -u)" >> $L
