set -o pipefail
cd /tmp/d7 && node scratch-frames.mjs --frames 13454,13534,13594,13654 --out /tmp/fl/sp-on --format preview --tier draft > /tmp/fl/sp-on.log 2>&1; echo "EXIT sp-on-draw $? $(date -u)" > /tmp/fl/sp-on.exit
cd /tmp/d6 && node scratch-frames.mjs --frames 10170,10250,10310,10370 --out /tmp/fl/sp-off --format preview --tier draft > /tmp/fl/sp-off.log 2>&1; echo "EXIT sp-off-draw $? $(date -u)" > /tmp/fl/sp-off.exit
rm -f /tmp/fl/walk3.exit
echo $$ > /tmp/fl/walk3.pgid
exec bash /tmp/fl/walk3.sh
