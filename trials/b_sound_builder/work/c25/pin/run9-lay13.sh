set -u
CK=$1; OUTD=$2; BKOFF=$3; PY=/tmp/bsenv/bin/python; mkdir -p $OUTD/logs
run() { n=$1; shift; ("$@" > $OUTD/logs/$n.log 2>&1; echo EXIT $? >> $OUTD/logs/$n.log); echo "$n $(tail -1 $OUTD/logs/$n.log)"; }
rm -f PINBALL-SEQ-1_LAY-6_* PINBALL-SEQ-2_LAY-6_* PINBALL-SEQ-3_LAY-9_* PINBALL-SEQ-4_LAY-9_* PINBALL-SEQ-5_LAY-13_* PINBALL-ALL-FIVE_n0-to-719_*
run seq1 $PY seq1.py $CK 6 5 10
run seq2 $PY seq2.py $CK 6
run seq3 $PY seq3.py $CK 9 _T59f-houseLeaf $BKOFF
run seq4 $PY seq4c.py $CK 9 _WAY-C
run seq5 $PY seq5.py $CK 13 _T88K-end-holds
run join $PY join9.py $CK PINBALL-ALL-FIVE_n0-to-719_ON-THE-TRUE-TAKE-a8e34fb6_720-clock_seq1-lay6_seq2-lay6_seq3-lay9_seq4-lay9_seq5-lay13_UNHEARD-by-any-person.wav
