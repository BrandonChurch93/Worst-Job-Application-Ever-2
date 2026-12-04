#!/bin/bash
L=/tmp/fl/trace5.log; : > $L
ON="fightLong.on=true verifyRest.on=true powerUp.on=true vacuumCut.on=true"
cd /tmp/d2
node scratch-trace.mjs --frames 10238 --out /tmp/fl/t5-off --format preview --tier draft --seed source > /tmp/fl/t5-off.txt 2>&1; echo "EXIT t5-off $? $(date -u)" >> $L
cp src/film-order.json /tmp/fl/film-order.tr.keep
python3 /tmp/fl/swany.py src/film-order.json $ON
node scratch-trace.mjs --frames 13522 --out /tmp/fl/t5-on --format preview --tier draft --seed source > /tmp/fl/t5-on.txt 2>&1; echo "EXIT t5-on $? $(date -u)" >> $L
cp /tmp/fl/film-order.tr.keep src/film-order.json
cmp src/film-order.json /tmp/dr/src/film-order.json; echo "d2 order restored cmp $?" >> $L
echo DONE >> $L
