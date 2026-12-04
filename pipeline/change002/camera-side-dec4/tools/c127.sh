cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ') free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C127 LON EXIT $?"
python3 /tmp/k1/setln.py /tmp/k1/shots24b.trial.ts src/boss/film/shots.ts "A9=[lens('mid', -143, 12, 310, 46, { at: [720, 590], lift: 185 })]"; echo "C127 SET EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd971 --tier draft --frames 9623,9625,9626,9628,9629,9631,9632,9634,9635,9637,9638,9640,9641,9643,9644,9646,9647,9649,9650,9651,9653,9654,9655 --name W5 > /tmp/k1/c127-cuts.log 2>&1; echo "C127 CUTS EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C127 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C127 CHAIN DONE
