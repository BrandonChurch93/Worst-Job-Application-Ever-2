cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C87 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd751; mkdir -p /tmp/k1/sd751
D="node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd751 --tier draft"
B=/tmp/k1/shots24b.trial.ts
one(){ python3 /tmp/k1/setln.py $B src/boss/film/shots.ts "$2"; echo "C87 SET $1 EXIT $?"; $D --frames $3 --name $1 > /tmp/k1/c87-$1.log 2>&1; echo "C87 $1 EXIT $?"; }
FA=9604,9605,9606,9607
one T0 "A3=[lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 175 })]" $FA
one T1 "A3=[lens('mid', -70, 4, 420, 46, { at: [790, 590], lift: 175 })]" $FA
one T2 "A3=[lens('mid', -110, 4, 420, 46, { at: [790, 590], lift: 175 })]" $FA
one T3 "A3=[lens('mid', -90, 11, 420, 46, { at: [790, 590], lift: 175 })]" $FA
one T4 "A3=[lens('mid', -68, 10, 420, 46, { at: [790, 590], lift: 175 })]" $FA
FW=9620,9627,9634,9641,9648,9656
one W2 "A9=[lens('mid', -135, 12, 360, 46, { at: [720, 590], lift: 185 })]" $FW
one W3 "A9=[lens('mid', -135, 12, 480, 46, { at: [760, 585], lift: 160 }), lens('mid', -135, 12, 330, 46, { at: [700, 600], lift: 195 })]" $FW
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C87 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C87 CHAIN DONE
