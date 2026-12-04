set -o pipefail
L=/tmp/fl/bb.log
cd /tmp/d9 && node scratch-frames.mjs --frames 10070,10072,10074,10076,10078,10080,10082,10084,10086,10088,10090,10092,10094,10096,10098,10100,10102,10104,10106,10108,10110,10112,10114,10116,10118,10120,10122,10124,10126,10128,10411,10420,10430 --out /tmp/fl/bb-off --format preview --tier draft >> $L 2>&1; echo "EXIT bb-off $? $(date -u)" >> $L
cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 10411,10420,10430 --out /tmp/fl/bb-cb --format preview --tier draft >> $L 2>&1; echo "EXIT bb-cb $? $(date -u)" >> $L
cd /tmp/d6 && node scratch-frames.mjs --frames 10411,10420,10430 --out /tmp/fl/bb-d6 --format preview --tier draft >> $L 2>&1; echo "EXIT bb-d6 $? $(date -u)" >> $L
cd /tmp/d10 && node scratch-frames.mjs --frames 13354,13356,13358,13360,13362,13364,13366,13368,13370,13372,13374,13376,13378,13380,13382,13384,13386,13388,13390,13392,13394,13396,13398,13400,13402,13404,13406,13408,13410,13412,13695,13704,13714 --out /tmp/fl/bb-on --format preview --tier draft >> $L 2>&1; echo "EXIT bb-on $? $(date -u)" >> $L
cd /tmp/d7 && node scratch-frames.mjs --frames 13695,13704,13714 --out /tmp/fl/bb-d7 --format preview --tier draft >> $L 2>&1; echo "EXIT bb-d7 $? $(date -u)" >> $L
