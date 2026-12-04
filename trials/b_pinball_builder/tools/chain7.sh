#!/bin/bash
cd /home/user/workspace/wjae
until grep -aq "^exit" /tmp/chain6.log; do sleep 5; done
date -u
node pipeline/change002/pinball-frames.mjs --at 20.90 --name band --format hd --tier review --tiles /tmp/hd-band
echo "band done $?"
node pipeline/change002/pinball-frames.mjs --at 20.25,20.2667,20.2833,21.1333,21.15,21.1667 --name heat --format hd --tiles /tmp/hd-heat
echo "heat done $?"
node pipeline/change002/pinball-frames.mjs --at 0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --name px --format preview --tiles /tmp/px-e
echo "px done $?"
date -u
