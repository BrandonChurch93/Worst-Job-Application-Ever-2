#!/bin/bash
L=/tmp/fl/trace3.log; : > $L
ON="fightLong.on=true verifyRest.on=true powerUp.on=true vacuumCut.on=true"
SETS=";arena-wounds;arena-wreck;arena-ground;boss-look1;finish-quake;stand;arena-lava;arena-finish,finish-fx,power-crater"
cd /tmp/d2
node scratch-trace.mjs --frames 10250 --out /tmp/fl/lz-off --format preview --tier draft --seed source --off "$SETS" > /tmp/fl/lz-off.txt 2>&1; echo "EXIT lz-off $? $(date -u)" >> $L
cp src/film-order.json /tmp/fl/film-order.tr.keep
python3 /tmp/fl/swany.py src/film-order.json $ON
node scratch-trace.mjs --frames 13534 --out /tmp/fl/lz-on --format preview --tier draft --seed source --off "$SETS" > /tmp/fl/lz-on.txt 2>&1; echo "EXIT lz-on $? $(date -u)" >> $L
cp /tmp/fl/film-order.tr.keep src/film-order.json
cmp src/film-order.json /tmp/dr/src/film-order.json; echo "d2 order restored cmp $?" >> $L
echo DONE >> $L
