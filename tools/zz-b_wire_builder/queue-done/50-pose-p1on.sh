set -o pipefail
cd /tmp/p1on && node zz-pose.mjs --frames 7700,8316,9100,9236,9237,9300,9400,9450,10300,12950,12951,12984,13184,13384,13534,13594,13654 --name p1on --out /tmp/fl/pose-p1on >> /tmp/fl/pose.log 2>&1; echo "EXIT pose-p1on $? $(date -u)" >> /tmp/fl/pose.log
