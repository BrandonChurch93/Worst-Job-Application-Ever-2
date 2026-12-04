set -o pipefail
L=/tmp/fl/lamps.log
F=10108,10110,10114,10118,10120,10130,10150,10170
cd /tmp/d8 && node scratch-lamps.mjs --frames $F --out /tmp/fl/scr/lamps-d8.json --format preview --tier draft >> $L 2>&1; echo "EXIT lamps-d8 $? $(date -u)" >> $L
cd /tmp/cb8 && node scratch-lamps.mjs --frames $F --out /tmp/fl/scr/lamps-cb8.json --format preview --tier draft >> $L 2>&1; echo "EXIT lamps-cb8 $? $(date -u)" >> $L
