#!/bin/bash
L=/tmp/fl/trace1.log; : > $L
ON="fightLong.on=true verifyRest.on=true powerUp.on=true vacuumCut.on=true"
cd /tmp/d2
node scratch-trace.mjs --frames 10250 --out /tmp/fl/tr-off --format preview --tier draft --seed source --dump yes > /tmp/fl/tr-off.txt 2>&1; echo "EXIT tr-off $? $(date -u)" >> $L
cp src/film-order.json /tmp/fl/film-order.tr.keep
python3 /tmp/fl/swany.py src/film-order.json $ON
node scratch-trace.mjs --frames 13534,13594,13654 --out /tmp/fl/tr-on --format preview --tier draft --seed source --dump yes > /tmp/fl/tr-on.txt 2>&1; echo "EXIT tr-on $? $(date -u)" >> $L
cp /tmp/fl/film-order.tr.keep src/film-order.json
cmp src/film-order.json /tmp/dr/src/film-order.json; echo "d2 order restored cmp $?" >> $L
echo DONE >> $L
