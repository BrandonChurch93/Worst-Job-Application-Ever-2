set -o pipefail
L=/tmp/fl/mend.log
for t in f5 f4; do cd /tmp/$t && node scratch-frames.mjs --frames 10240,10260,10280,10300,10320,10340,10360,10380,10390,10400 --out /tmp/fl/mend-$t --format preview --tier draft >> $L 2>&1; echo "EXIT mend-$t-tens $? $(date -u)" >> $L; done
