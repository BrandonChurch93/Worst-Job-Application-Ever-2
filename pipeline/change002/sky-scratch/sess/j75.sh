cd /tmp/cc_s95
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8518-8797 > /tmp/sess/s95-960.log 2>&1; echo "960 list EXIT $?"; tail -3 /tmp/sess/s95-960.log | cut -c1-300
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --tier draft --assets web --holes 8518-8797 > /tmp/sess/s95-1920.log 2>&1; echo "1920 list EXIT $?"; tail -3 /tmp/sess/s95-1920.log | cut -c1-300
date -u +%H:%M:%S
