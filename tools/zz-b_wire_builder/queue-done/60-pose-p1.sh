set -o pipefail
cd /tmp/p1 && node zz-pose.mjs --frames 7700,8000,8800,8900,9000,9600,9666,9667,9700,9900,10100,10250,10310,10370 --name p1 --out /tmp/fl/pose-p1 >> /tmp/fl/pose.log 2>&1; echo "EXIT pose-p1 $? $(date -u)" >> /tmp/fl/pose.log
