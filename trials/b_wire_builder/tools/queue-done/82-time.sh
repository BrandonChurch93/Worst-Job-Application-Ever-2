set -o pipefail
L=/tmp/fl/time.log
S=";;arena;arena-ground;arena-wreck;arena-finish;arena-wounds;arena-lava;beyond;boss-look1;finish;stand;finish-fx;finish-quake;fight-fx;power-crater;"
cd /tmp/m8 && node scratch-time.mjs --frames 10114 --out /tmp/fl/time-m8 --format preview --tier draft --off "$S" >> $L 2>&1; echo "EXIT time-m8 $? $(date -u)" >> $L
