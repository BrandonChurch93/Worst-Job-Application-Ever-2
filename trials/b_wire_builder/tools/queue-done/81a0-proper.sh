set -o pipefail
L=/tmp/fl/mend.log
for t in f5 f4; do cd /tmp/$t && node scratch-frames.mjs --frames 10210,10230,10250,10270,10290,10310,10330,10350,10370 --out /tmp/fl/mend-$t --format preview --tier draft >> $L 2>&1; echo "EXIT mend-$t-proper $? $(date -u)" >> $L; done
