set -o pipefail
L=/tmp/fl/bb.log
F=10446,10789,11732,11875,12103
cd /tmp/d10 && node scratch-frames.mjs --frames $F --out /tmp/fl/bbg-on --format preview --tier draft >> $L 2>&1; echo "EXIT bbg-on $? $(date -u)" >> $L
cd /tmp/d7 && node scratch-frames.mjs --frames $F --out /tmp/fl/bbg-d7 --format preview --tier draft >> $L 2>&1; echo "EXIT bbg-d7 $? $(date -u)" >> $L
cd /tmp/m1 && node scratch-frames.mjs --frames 10411,10420,10430 --out /tmp/fl/bb-m1 --format preview --tier draft >> $L 2>&1; echo "EXIT bb-m1 $? $(date -u)" >> $L
cd /tmp/d8 && node scratch-trace.mjs --frames 10411 --out /tmp/fl/post-t1 --format preview --tier draft --dump yes --off ";blow-sparks;arena-wreck;arena-chips;arena-wisps;boss-look1;arena-finish,finish-fx,power-crater" >> $L 2>&1; echo "EXIT post-t1 $? $(date -u)" >> $L
cd /tmp/d11 && node scratch-trace.mjs --frames 13382 --out /tmp/fl/on-t1 --format preview --tier draft --dump yes --off ";blow-sparks;arena-wreck;arena-chips;arena-wisps;arena-wounds;arena-lava;arena-finish,finish-fx,power-crater;arena-ground" >> /tmp/fl/wtrace.log 2>&1; echo "EXIT on-t1 $? $(date -u)" >> /tmp/fl/wtrace.log
cd /tmp/m1 && node scratch-frames.mjs --frames 10078,10108,10110,10114,10118,10130,10150 --out /tmp/fl/walk-m1 --format preview --tier draft >> $L 2>&1; echo "EXIT walk-m1 $? $(date -u)" >> $L
cd /tmp/m8 && node scratch-lamps.mjs --frames 10108,10110,10114,10130 --out /tmp/fl/scr/lamps-m8.json --format preview --tier draft >> /tmp/fl/lamps.log 2>&1; echo "EXIT lamps-m8 $? $(date -u)" >> /tmp/fl/lamps.log
cd /tmp/d8e && node scratch-emit.mjs --frames 10078,10108,10114,10130,10411 --out /tmp/fl/scr/emit-d8.json --format preview --tier draft >> /tmp/fl/lamps.log 2>&1; echo "EXIT emit-d8 $? $(date -u)" >> /tmp/fl/lamps.log
cd /tmp/cb8e && node scratch-emit.mjs --frames 10078,10108,10114,10130,10411 --out /tmp/fl/scr/emit-cb8.json --format preview --tier draft >> /tmp/fl/lamps.log 2>&1; echo "EXIT emit-cb8 $? $(date -u)" >> /tmp/fl/lamps.log
