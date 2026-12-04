#!/bin/bash
L=/tmp/fl/os-last.log; : > $L
cd /tmp/d2
node scratch-frames.mjs --frames 1730,1800,1874 --out /tmp/fl/os-last-off --format preview --tier draft > /tmp/fl/os-last-off.txt 2>&1; echo "EXIT os-last-off $? $(date -u)" >> $L
for f in 1730 1800 1874; do cmp /tmp/fl/os-after/f00$f.png /tmp/fl/os-last-off/f00$f.png; echo "cmp $f $?" >> $L; done
cp src/film-sharp.ts /tmp/fl/film-sharp.keep.ts
for way in last first; do
  sed "s/^let says: Says | null = null$/let says: Says | null = (f) => (f >= 1728 \&\& f < 1875 ? '$way' : false)/" /tmp/fl/film-sharp.keep.ts > src/film-sharp.ts
  grep -c "'$way' : false" src/film-sharp.ts >> $L
  node scratch-frames.mjs --frames 1730,1800,1874 --out /tmp/fl/os-$way-on --format preview --tier draft > /tmp/fl/os-$way-on.txt 2>&1; echo "EXIT os-$way-on $? $(date -u)" >> $L
done
cp /tmp/fl/film-sharp.keep.ts src/film-sharp.ts
cmp src/film-sharp.ts /tmp/dr/src/film-sharp.ts; echo "restored cmp $?" >> $L
echo DONE >> $L
