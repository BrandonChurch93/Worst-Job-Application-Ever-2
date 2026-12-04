set -o pipefail
L=/tmp/fl/wtrace.log
cd /tmp/d8 && node scratch-trace.mjs --frames 10114,10130 --out /tmp/fl/wtrace-t1 --format preview --tier draft --dump yes --off ";arena-wounds;arena-wreck;arena-ground;boss-look1;finish-quake;stand;arena-lava;arena-finish,finish-fx,power-crater;arena-chips;arena-wisps;blow-sparks" >> $L 2>&1; echo "EXIT wtrace-t1 $? $(date -u)" >> $L
