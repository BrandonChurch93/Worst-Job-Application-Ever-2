#!/bin/bash
# usage: run-at.sh item name target [extra env]
C=/home/user/workspace/wjae/out/work/bs/c24; item=$1; n=$2; T=$3
cd /tmp/wjae-snd
DUCK=0 TARGET=$T SWAP=$C/$item/swap-$n.json nice -n 19 node $C/mix-swap.mjs /tmp/wjae-snd $C/scene/film-$item-$n novoice > $C/scene/mix3-$item-$n.log 2>&1; echo EXIT $? >> $C/scene/mix3-$item-$n.log
python3 -c "import json;j=json.load(open('$C/scene/film-$item-$n.json'));print('$item $n target $T lufs',j['lufs'],'gain',j['gainDb'],'tp',j['truePeakDb'])"
tail -n 1 $C/scene/mix3-$item-$n.log
