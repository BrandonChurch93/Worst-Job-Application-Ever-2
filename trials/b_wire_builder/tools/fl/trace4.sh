#!/bin/bash
L=/tmp/fl/trace4.log; : > $L
cd /tmp/d2
cp src/film-order.json /tmp/fl/film-order.tr.keep
python3 /tmp/fl/swany.py src/film-order.json fightLong.on=true
node scratch-trace.mjs --frames 13166 --out /tmp/fl/t4-fight-only --format preview --tier draft --seed source > /tmp/fl/t4-fight-only.txt 2>&1; echo "EXIT t4-fight-only $? $(date -u)" >> $L
cp /tmp/fl/film-order.tr.keep src/film-order.json
python3 /tmp/fl/swany.py src/film-order.json verifyRest.on=true powerUp.on=true vacuumCut.on=true
node scratch-trace.mjs --frames 10618 --out /tmp/fl/t4-three-only --format preview --tier draft --seed source > /tmp/fl/t4-three-only.txt 2>&1; echo "EXIT t4-three-only $? $(date -u)" >> $L
cp /tmp/fl/film-order.tr.keep src/film-order.json
cmp src/film-order.json /tmp/dr/src/film-order.json; echo "d2 order restored cmp $?" >> $L
echo DONE >> $L
