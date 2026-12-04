#!/bin/bash
# usage: final.sh LIST NAME FRAMES L7 FIRE
B=/home/user/workspace/wjae/out/work/bs; C=$B/c24; M=$C/cut/mix
LIST=$1; NAME=$2; FRAMES=$3; L7=$4; FIRE=$5
S=$C/cut/shout/SHOUT-STAND-IN_OLD-WORDS-five-years_held-draft_line.boss.finish.0.wav
W=$B/c23/$(python3 -c "import json;print(json.load(open('$B/c23/working-mix.json'))['file'])")
F1=$(python3 -c "print(round($FIRE-192717/800))")
FL=ONE-SOUND-FILE_${NAME}_${FRAMES}-frames_shout-stand-in-OLD-WORDS_music-cut-before-I-HAVE-and-back-on-the-blast_${TAIL:-first-lay-no-one-has-heard}.flac
cd /tmp/wjae-snd || exit 1
(PREOUT=$M/pre-film-layer-$NAME.wav OUT=$C/cut/out-mix2.json SKIPLINES=line.boss.unfold.0,line.boss.unfold.1,line.boss.unfold.2 LAYERS=$W@7008,$S@$F1$EXTRA CUT=$LIST nice -n 19 node $C/mix-one.mjs /tmp/wjae-snd $M/one-$NAME > $M/one-$NAME.log 2>&1; echo EXIT $? >> $M/one-$NAME.log); tail -n 1 $M/one-$NAME.log
cd $M || exit 1
(nice -n 19 /tmp/bsenv/bin/python proof.py one-$NAME $LIST $FL > proof-$NAME.log 2>&1; echo EXIT $? >> proof-$NAME.log); tail -n 1 proof-$NAME.log
(nice -n 19 /tmp/bsenv/bin/python levels.py pre-film-layer-$NAME.wav $S $F1 $FIRE $L7 $LIST > levels-$NAME.log 2>&1; echo EXIT $? >> levels-$NAME.log); tail -n 1 levels-$NAME.log
(nice -n 19 /tmp/bsenv/bin/python voice.py $FRAMES $F1 $FIRE $L7 $S $NAME > voice-$NAME.log 2>&1; echo EXIT $? >> voice-$NAME.log); tail -n 1 voice-$NAME.log
echo F1 $F1; date -u +%H:%M:%SZ
