L=/tmp/r10/j18.log
cd /tmp/wjae-j13 && node /tmp/fl/pulltimes.mjs --seconds 40 > /tmp/r10/pulltimes-cb.txt 2>&1; echo "EXIT pulltimes-cb $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/pulltimes.mjs --seconds 40 > /tmp/r10/pulltimes-tip.txt 2>&1; echo "EXIT pulltimes-tip $? $(date -u)" >> $L
