set -o pipefail
L=/tmp/fl/sky.log
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 7602,7620,7640,7644,7645,7650,7699,7700,7701,7720 --out /tmp/fl/sky-cb --format preview --tier draft >> $L 2>&1; echo "EXIT sky-cb $? $(date -u)" >> $L
