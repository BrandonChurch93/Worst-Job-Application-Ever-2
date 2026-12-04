set -u
CK=$1; OUTD=$2; BKOFF=$3; JOIN=$4; PY=/tmp/bsenv/bin/python; mkdir -p $OUTD/logs
run() { n=$1; shift; ("$@" > $OUTD/logs/$n.log 2>&1; echo EXIT $? >> $OUTD/logs/$n.log); echo "$n $(tail -1 $OUTD/logs/$n.log)"; }
rm -f PINBALL-SEQ-1_LAY-7_* PINBALL-SEQ-2_LAY-7_* PINBALL-SEQ-2_LAY-8_* PINBALL-SEQ-3_LAY-11_* PINBALL-SEQ-4_LAY-11_* PINBALL-SEQ-5_LAY-15_* PINBALL-ALL-FIVE_n0-to-*_seq1-lay7_*
run seq1 $PY seq1.py $CK 7 5 10
run seq2 $PY seq2.py $CK 8 0
run seq3 $PY seq3.py $CK 11 _T59f-houseLeaf $BKOFF
run seq4 $PY seq4c.py $CK 11 _WAY-C crackle-off-before-clicks
run seq5 $PY seq5.py $CK 15 _T88K-end-holds
run join $PY join9.py $CK $JOIN
