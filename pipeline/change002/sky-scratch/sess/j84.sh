cd /tmp/cc_j97
date -u +"start %H:%M:%SZ"
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 7864-8169 > /tmp/sess/t97-j-holes.log 2>&1; echo "960 holes list on a4eee659 + overlay + piece EXIT $?"
date -u +"end %H:%M:%SZ"
tail -3 /tmp/sess/t97-j-holes.log | cut -c1-400
