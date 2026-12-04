cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ') free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C124 LON EXIT $?"
python3 /tmp/k1/setln.py /tmp/k1/shots24b.trial.ts src/boss/film/shots.ts "A9=[lens('mid', -143, 12, 310, 46, { at: [720, 590], lift: 185 })]"; echo "C124 SET EXIT $?"
rm -rf /tmp/k1/sd971
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd971 --tier draft --frames 9620,9621,9622,9624,9627,9630,9633,9636,9639,9642,9645,9648,9652,9656 --name W5 > /tmp/k1/c124-cuts.log 2>&1; echo "C124 CUTS EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C124 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C124 CHAIN DONE
