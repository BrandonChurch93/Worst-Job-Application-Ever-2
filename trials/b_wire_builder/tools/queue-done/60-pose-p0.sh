set -o pipefail
cd /tmp/p0 && node zz-pose.mjs --frames 7700,8000,8800,8900,9000,9600,9666,9667,9700,9900,10100,10250,10310,10370 --name p0 --out /tmp/fl/pose-p0 >> /tmp/fl/pose.log 2>&1; echo "EXIT pose-p0 $? $(date -u)" >> /tmp/fl/pose.log
