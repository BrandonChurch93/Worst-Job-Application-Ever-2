#!/bin/bash
C=/home/user/workspace/wjae/out/work/bs/c24; n=$1; way=$2; T=$3
cd /tmp/wjae-snd
DUCK=0 TARGET=$T ROLL=$ROLL TOUCH=$C/pin/pinball-hit-events-cb4be3a6.csv TOUCHDUMP=$C/pin/ts nice -n 19 node $C/mix-touch.mjs /tmp/wjae-snd $C/pin/mix/film-$n novoice > $C/pin/mix/mix-$n.log 2>&1; echo EXIT $? >> $C/pin/mix/mix-$n.log
python3 -c "import json;j=json.load(open('$C/pin/mix/film-$n.json'));print('$n way $way target $T lufs',j['lufs'],'gain',j['gainDb'],'tp',j['truePeakDb'],'cues',j['cuesLaid'],'touch silent',len(j['touchSilent']))"
tail -n 2 $C/pin/mix/mix-$n.log | cut -c1-300
