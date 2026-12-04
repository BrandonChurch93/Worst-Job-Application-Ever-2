set -o pipefail
L=/tmp/fl/wtrace.log
cd /tmp/cb8 && node scratch-trace.mjs --frames 10114,10130 --out /tmp/fl/wtrace-cb8 --format preview --tier draft --dump yes --off ";arena-wounds;arena-ground;boss-look1;arena-lava;arena-finish,finish-fx,power-crater" >> $L 2>&1; echo "EXIT wtrace-cb8 $? $(date -u)" >> $L
