#!/bin/bash
# usage: run-swap.sh item name ; two passes so the master gain equals the film's 4.83 dB
C=/home/user/workspace/wjae/out/work/bs/c24; item=$1; n=$2
cd /tmp/wjae-snd
T=$(python3 -c "import json;j=json.load(open('$C/scene/film-$item-$n.json'));print(round(j['lufs']-j['gainDb']+4.83,2))" 2>/dev/null)
if [ -z "$T" ]; then
  DUCK=0 SWAP=$C/$item/swap-$n.json nice -n 19 node $C/mix-swap.mjs /tmp/wjae-snd $C/scene/film-$item-$n novoice > $C/scene/mix-$item-$n.log 2>&1; echo EXIT $? >> $C/scene/mix-$item-$n.log
  T=$(python3 -c "import json;j=json.load(open('$C/scene/film-$item-$n.json'));print(round(j['lufs']-j['gainDb']+4.83,2))")
fi
DUCK=0 TARGET=$T SWAP=$C/$item/swap-$n.json nice -n 19 node $C/mix-swap.mjs /tmp/wjae-snd $C/scene/film-$item-$n novoice > $C/scene/mix2-$item-$n.log 2>&1; echo EXIT $? >> $C/scene/mix2-$item-$n.log
python3 -c "import json;j=json.load(open('$C/scene/film-$item-$n.json'));print('$item $n target $T lufs',j['lufs'],'gain',j['gainDb'],'tp',j['truePeakDb'])"
tail -n 1 $C/scene/mix2-$item-$n.log
