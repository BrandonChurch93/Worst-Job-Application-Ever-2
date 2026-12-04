#!/bin/bash
L=/tmp/fl/gate.log; : > $L
ON="fightLong.on=true verifyRest.on=true powerUp.on=true vacuumCut.on=true"
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 10250,10310,10370 --out /tmp/fl/gate-cb --format preview --tier draft > /tmp/fl/gate-cb.txt 2>&1; echo "EXIT gate-cb $? $(date -u)" >> $L
git -C /tmp/wjae-j13 status --short | head -5 >> $L
for t in d2:tip sjt:sj; do d=/tmp/${t%%:*}; n=${t##*:}
  cd $d && node scratch-frames.mjs --frames 10250,10310,10370 --out /tmp/fl/gate-$n-off --format preview --tier draft > /tmp/fl/gate-$n-off.txt 2>&1; echo "EXIT gate-$n-off $? $(date -u)" >> $L
  cp src/film-order.json /tmp/fl/film-order.$n.keep
  python3 /tmp/fl/swany.py src/film-order.json $ON
  node scratch-frames.mjs --frames 13534,13594,13654 --out /tmp/fl/gate-$n-on --format preview --tier draft > /tmp/fl/gate-$n-on.txt 2>&1; echo "EXIT gate-$n-on $? $(date -u)" >> $L
  cp /tmp/fl/film-order.$n.keep src/film-order.json
done
cmp /tmp/d2/src/film-order.json /tmp/dr/src/film-order.json; echo "d2 order restored cmp $?" >> $L
cmp /tmp/sjt/src/film-order.json /tmp/sj/src/film-order.json; echo "sjt order restored cmp $?" >> $L
echo DONE >> $L
