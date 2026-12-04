L=/tmp/r10/j18.log
cd /tmp/j16on || exit 1
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node scratch-cues.mjs > /tmp/r10/cues-j25-seven-and-wait.txt 2>&1; echo "EXIT cues-j25-seven-and-wait $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json
node scratch-cues.mjs > /tmp/r10/cues-j25-off.txt 2>&1; echo "EXIT cues-j25-off $? $(date -u)" >> $L
[ "$(git -C /tmp/dr rev-parse ccd38349:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT cues-overlay-out $? $(date -u)" >> $L
