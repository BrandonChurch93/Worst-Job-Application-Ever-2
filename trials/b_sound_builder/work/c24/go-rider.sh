#!/bin/bash
# usage: RIDERLINES=id:frame go-rider.sh LIST NAME "TIP WORDS"
B=/home/user/workspace/wjae/out/work/bs; C=$B/c24; M=$C/cut/mix
LIST=$1; NAME=$2; TIP=$3
R=$(python3 - "$LIST" <<'PY'
import json,sys,hashlib
B='/home/user/workspace/wjae/out/work/bs/'
L=json.load(open(sys.argv[1])); O=json.load(open(B+'c24/cut/CUTLIST-a4eee659-seven-and-wait.json'))
ev={}
for e in L['events']: ev.setdefault(e['name'],[]).append(e['frame'])
l7=[l['first'] for l in L['lines'] if l['id']=='line.boss.unfold.1'][0]; fire=ev['finish-fire'][0]; walk=ev['finish-walk'][0]
V=json.load(open(B+'c21/values.json')); W=json.load(open(B+'c23/mix-values.json'))
key=lambda E:[(e['name'],e['frame']) for e in E['events'] if 6900<=e['frame']<=12900]
import os
rid=dict(x.split(':') for x in os.environ.get('RIDERLINES','').split(',') if x)
same=key(L)==key(O) and [(l['id'],l['first']) for l in L['lines'][:8]]==[(l['id'],int(rid.get(l['id'],l['first']))) for l in O['lines'][:8]]
ok=same and V['finish']['returnFrame']==fire and V['finish']['closeTailOnFrame']==walk and W['line7HeardFirstFrame']==l7
print(L['frameCount'],l7,fire,walk,'OK' if ok else 'MOVED')
PY
)
set -- $R; FRAMES=$1; L7=$2; FIRE=$3; WALK=$4; echo "list frames $FRAMES | line 7 first $L7 | finish-fire $FIRE | finish-walk $WALK | boss scene against the lay: $5"
if [ "$5" != OK ]; then echo "STOP: an event from 6900 to 12900, a line, or a laid value differs; lay the fight again first"; exit 2; fi
bash $C/final.sh $LIST $NAME $FRAMES $L7 $FIRE
cd $M || exit 1
(nice -n 19 /tmp/bsenv/bin/python bands.py $NAME $LIST > bands-$NAME.log 2>&1; echo EXIT $? >> bands-$NAME.log); tail -n 1 bands-$NAME.log
F=$(ls ONE-SOUND-FILE_${NAME}_*.flac)
(/tmp/bsenv/bin/python note.py $NAME $LIST "$F" "$TIP" > note-$NAME.log 2>&1; echo EXIT $? >> note-$NAME.log); tail -n 1 note-$NAME.log
ls -la "$F" NOTE_$NAME.md BANDS_$NAME.md LAY-RECORD_$NAME.json VOICE-ONLY_*_${NAME}_*.flac MUSIC-ONLY_*_${NAME}_*.flac | awk '{print $5, $9}'
date -u +%H:%M:%SZ
