set -u
CK=$1; OUTD=$2; HEADTXT=$3; DESC=$4; HEADS=$5; RUL=$6; BUNDLE=$7; PY=/tmp/bsenv/bin/python
NOW="$(date -u +%H:%MZ), $(TZ=America/Boise date +'%-I:%M %p MT')"
run() { n=$1; shift; ("$@" > $OUTD/logs/$n.log 2>&1; echo EXIT $? >> $OUTD/logs/$n.log); echo "$n $(tail -1 $OUTD/logs/$n.log)"; }
run docs $PY mk11docs.py "$HEADTXT" $CK
for q in 1 2 3 4 5; do run sheet$q $PY sheet45.py $q "$NOW" "$DESC"; done
run names $PY names12.py "$NOW" $CK "$HEADS" "$RUL"
cat PINBALL-SEQ-1_LAY-7_sound-sheet.md PINBALL-SEQ-2_LAY-7_sound-sheet.md PINBALL-SEQ-3_LAY-11_sound-sheet.md PINBALL-SEQ-4_LAY-11_sound-sheet.md PINBALL-SEQ-5_LAY-15_sound-sheet.md > $BUNDLE
echo "clock read $NOW"
