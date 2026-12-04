#!/bin/bash
# link.sh FIRST ATTDIR [ATTDIR2] : link a machine's mailed files into /tmp/thu/pieces/FIRST and check them against its DONE line
F=$1; shift; P=/tmp/thu/pieces/$F; mkdir -p $P
for d in "$@"; do for f in $d/*; do ln -sf $f $P/; done; done
D=$P/done.txt; [ -f $D ] || { echo "NO done.txt in $P"; exit 1; }
grep -o 'DONE [0-9:Z]* own [0-9-]* through [0-9]*' $D; grep -o 'DRAW EXIT [0-9]* wall [0-9]* s | fail lines [0-9]*' $D; grep -o 'sha256 lines [0-9]* of [0-9]*' $D; grep -o 'head [0-9a-f]* overlay md5 [0-9a-f]*' $D
ok=1
for m in $P/*.mp4; do s=$(sha256sum $m | cut -c1-64); n=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $m); if grep -q $s $D; then echo "  $(basename $m) $(stat -L -c %s $m) B pictures $n sha256 EQUAL to the DONE line"; else echo "  $(basename $m) sha256 NOT in the DONE line"; ok=0; fi; done
for t in $P/*.tar; do echo "  $(basename $t) $(tar -tf $t | wc -l) pictures"; done
[ $ok = 1 ] && echo "PIECE $F OK" || echo "PIECE $F NOT OK"
