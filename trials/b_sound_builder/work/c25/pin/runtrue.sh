set -u
CK=$1; OUTD=$2; HEAD=$3; L2=$4; L3=$5; L4=$6; L5=$7; PY=/tmp/bsenv/bin/python; mkdir -p $OUTD/logs
run() { n=$1; shift; ("$@" > $OUTD/logs/$n.log 2>&1; echo EXIT $? >> $OUTD/logs/$n.log); echo "$n $(tail -1 $OUTD/logs/$n.log)"; }
run seq2 $PY seq2.py $CK $L2
run seq3 $PY seq3.py $CK $L3 _T59f-houseLeaf
run seq4 $PY seq4c.py $CK $L4 _WAY-C
run seq5 $PY seq5.py $CK $L5 _T60-T62-T66-tail-yields
C="$(TZ=America/Boise date +"%-I:%M %p MT") ($(date -u +%H:%MZ))"; echo "clock read $C"
D="the true take of the pinball builder's head $HEAD (wip/b_pinball_builder-pinball), 993 frames"
run sheet2 $PY sheet2.py "$C" ", the true take of head $HEAD"
run sheet3 $PY sheet45.py 3 "$C" "$D"
run sheet4 $PY sheet45.py 4 "$C" "$D"
run sheet5 $PY sheet45.py 5 "$C" "$D"
J=PINBALL-ALL-FIVE_n0-to-992_ON-THE-TRUE-TAKE-$HEAD-WAY-C_seq1-lay5_seq2-lay${L2}_seq3-lay${L3}_seq4-lay${L4}_seq5-lay${L5}_UNHEARD-by-any-person.wav
run join $PY joinall.py $J
for f in $(for q in 2 3 4 5; do $PY -c "import json; print(json.load(open('seq$q.json'))['file'])"; done) $J PINBALL-SEQ-2_LAY-${L2}_sound-sheet.md PINBALL-SEQ-3_LAY-${L3}_sound-sheet.md PINBALL-SEQ-4_LAY-${L4}_sound-sheet.md PINBALL-SEQ-5_LAY-${L5}_sound-sheet.md seq2.json seq3.json seq4.json seq5.json; do cp -p "$f" $OUTD/; done
cd $OUTD; for f in *.wav *.md; do echo "$(stat -c %s "$f") $(sha256sum "$f" | cut -c1-64) $f"; done
