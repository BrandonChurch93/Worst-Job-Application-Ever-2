L=/tmp/r10/j18.log
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/int || exit 1
f=src/pages/step3/index.ts
[ "$(git -C /tmp/dr rev-parse 6ef8d7ec:$f)" = "$(git hash-object $f)" ]; echo "EXIT control-int-is-6ef8d7ec $? $(date -u)" >> $L
git -C /tmp/dr show bf45bbfe:$f > $f.tmpx && mv $f.tmpx $f; [ "$(git -C /tmp/dr rev-parse bf45bbfe:$f)" = "$(git hash-object $f)" ]; echo "EXIT control-swap-to-bf45bbfe $? $(date -u)" >> $L
node /tmp/fl/live-run.mjs --bot keen --seed 20261124 --step 3 --at 0.5,0.9,1.5,2.5,3.5,6 --out /tmp/fl/s3live-noline > /tmp/r10/s3live-noline.txt 2>&1; echo "EXIT s3live-noline(bf45bbfe) $? $(date -u)" >> $L
git -C /tmp/dr show 6ef8d7ec:$f > $f.tmpx && mv $f.tmpx $f; [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:$f)" = "$(git hash-object $f)" ]; echo "EXIT control-restored-6ef8d7ec $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/s3live-cb /tmp/fl/s3live-noline > /tmp/r10/s3live-noline.cmp 2>&1; echo "EXIT s3live-noline-cmp $? $(date -u)" >> $L
cd /tmp/j16on && cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json && sed 's/^setFilmFrame(sourceFrame(start, true))$//; s/^  setFilmFrame(sourceFrame(f + 1, true))$//; s/f < start + 217/f < start + 420/' scratch-push.mjs > scratch-push-nofilm.mjs && node scratch-push-nofilm.mjs > /tmp/fl/push-j24-nofilm.txt 2>&1; echo "EXIT push-j24-nofilm $? $(date -u)" >> $L
cp /tmp/r10/sw/off-j23.json src/film-order.json; [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:src/film-order.json)" = "$(git hash-object src/film-order.json)" ]; echo "EXIT nofilm-overlay-out $? $(date -u)" >> $L
