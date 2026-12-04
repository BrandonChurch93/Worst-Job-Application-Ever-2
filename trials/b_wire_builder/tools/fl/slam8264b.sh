#!/bin/bash
A=/home/user/.perplexity/attachments
BOSS=$A/03dbcaadf73c4564a06032bb48482035/boss-slam-try8-ONE-on-cb4be3a6.patch
log=/tmp/fl/slam8264b.log; : > $log
sync(){ rsync -a --delete /tmp/slam/src/ /tmp/slamt/src/; rsync -a --delete /tmp/slam/tests/ /tmp/slamt/tests/; }
draw(){ cd /tmp/slamt; node scratch-wound.mjs --frames 8264 --out /tmp/fl/s8264/$1 --format preview --tier draft --off "$2" > /tmp/fl/s8264-$1.log 2>&1; echo "EXIT s8264-$1 $? $(date -u)" >> $log; }
sync; draw try8-wreck-layers "o45.7;o2;o46.2;o45.75,o45.76,o45.77,o45.78"
sync; cd /tmp/slamt; git apply -R $BOSS; echo "rev boss $?" >> $log; draw lessboss-wreck-layers "all;inst;o45.7;o2"
sync
echo "EXIT slam8264b 0 $(date -u)" >> $log
