# mkprobe.sh NAME ORDER "12 numbers" "frames": a snapshot of the working tree with the slow on and the straight view, one lens, one job
n=$1; k=$2; v=$3; fr=$4; cut=$5
bash /tmp/q/snap.sh /tmp/s-i7 $n >/dev/null
sed -i 's/^export const PINBALL_SLOW = 0$/export const PINBALL_SLOW = 0.7/' /tmp/s-$n/src/config.ts
sed -i 's/"view": "near"/"view": "straight"/' /tmp/s-$n/src/film-order.json
python3 /tmp/coilset.py /tmp/s-$n $v
[ -n "$cut" ] && sed -i "s/\[30.1499, 'street-low'\]/[$cut, 'street-low']/" /tmp/s-$n/src/pages/step3/tempo.ts
at=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in [$fr]))")
echo "cd /tmp/s-$n && node pipeline/change002/pinball-frames.mjs --at $at --format preview --tier draft --name ab --tiles /tmp/$n" > /tmp/q/todo/$k-$n-p.sh
grep -c "PINBALL_SLOW = 0.7" /tmp/s-$n/src/config.ts
