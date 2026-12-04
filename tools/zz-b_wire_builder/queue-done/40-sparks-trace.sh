set -o pipefail
L=/tmp/fl/sparks.log
cd /tmp/d8 && node scratch-trace.mjs --frames 10098 --out /tmp/fl/sparks-t1 --format preview --tier draft --dump yes --off ";arena-wounds;arena-wreck;arena-ground;boss-look1;finish-quake;stand;arena-lava;arena-finish,finish-fx,power-crater" >> $L 2>&1; echo "EXIT sparks-t1 $? $(date -u)" >> $L
