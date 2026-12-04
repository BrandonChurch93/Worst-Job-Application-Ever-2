#!/bin/bash
# usage: run2.sh item name ; first pass at the film's target, second corrected so the master gain is the film's 4.83 dB
C=/home/user/workspace/wjae/out/work/bs/c24; item=$1; n=$2
$C/run-at.sh $item $n -16.62 > /dev/null
T=$(python3 -c "import json;j=json.load(open('$C/scene/film-$item-$n.json'));print(round(-16.62+(4.83-j['gainDb'])/1.236,2))")
$C/run-at.sh $item $n $T
