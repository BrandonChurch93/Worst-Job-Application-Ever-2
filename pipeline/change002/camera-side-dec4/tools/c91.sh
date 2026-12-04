cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C91 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd791; mkdir -p /tmp/k1/sd791
D="node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd791 --tier draft"
B=/tmp/k1/shots24b.trial.ts
one(){ python3 /tmp/k1/setln.py $B src/boss/film/shots.ts "$2"; echo "C91 SET $1 EXIT $?"; $D --frames $3 --name $1 > /tmp/k1/c91-$1.log 2>&1; echo "C91 $1 EXIT $?"; }
FA=$(seq -s, 9599 9619)
one T2 "A3=[lens('mid', -110, 4, 420, 46, { at: [790, 590], lift: 175 })]" $FA
FW=9620,9623,9627,9630,9634,9638,9641,9648,9656
one W4 "A9=[lens('mid', -135, 12, 310, 46, { at: [720, 590], lift: 185 })]" $FW
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C91 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C91 CHAIN DONE
