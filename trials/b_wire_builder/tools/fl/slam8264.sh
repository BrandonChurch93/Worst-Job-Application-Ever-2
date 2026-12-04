#!/bin/bash
A=/home/user/.perplexity/attachments
BOSS=$A/03dbcaadf73c4564a06032bb48482035/boss-slam-try8-ONE-on-cb4be3a6.patch
RIVER=$A/6d745fff6ea04e6f9a1bc5fdb59e07a1/arena-river-banks-rafts.patch
MEND=$A/a1c6b7182ddc44689201798109a0f1c3/arena-banks-mend.patch
GEY=$A/4eabe972e0764808b3ee4cd83641d41c/arena-geyser-floor-46f44ece.patch
SLAM=$A/4eabe972e0764808b3ee4cd83641d41c/arena-slam-draft-v9.patch
log=/tmp/fl/slam8264.log; : > $log
sync(){ rsync -a --delete /tmp/slam/src/ /tmp/slamt/src/; rsync -a --delete /tmp/slam/tests/ /tmp/slamt/tests/; }
draw(){ cd /tmp/slamt; node scratch-wound.mjs --frames 8264 --out /tmp/fl/s8264/$1 --format preview --tier draft --off "$2" > /tmp/fl/s8264-$1.log 2>&1; echo "EXIT s8264-$1 $? $(date -u)" >> $log; }
mkdir -p /tmp/fl/s8264
sync; draw all-on-and-wreck-off ";all;inst;smoke;puff"
sync; cd /tmp/slamt; git apply -R $SLAM; echo "rev slam $?" >> $log; draw less-arena-slam ""
sync; cd /tmp/slamt; git apply -R $SLAM && git apply -R $GEY && git apply -R $MEND && git apply -R $RIVER; echo "rev arena all $?" >> $log; draw less-arena-all ""
sync; cd /tmp/slamt; git apply -R $BOSS; echo "rev boss $?" >> $log; draw less-boss ""
sync
cd /tmp/d2; node scratch-frames.mjs --frames 8264 --out /tmp/fl/s8264/tip --format preview --tier draft > /tmp/fl/s8264-tip.log 2>&1; echo "EXIT s8264-tip $? $(date -u)" >> $log
echo "EXIT slam8264 0 $(date -u)" >> $log
