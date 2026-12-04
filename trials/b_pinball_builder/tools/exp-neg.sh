cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6906,6909)))")
sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [0-9.]*,/lens: 0, fill: 0.1, face: -1,/" src/table/burst.ts; grep -o "lens: [^}]*}" src/table/burst.ts
rm -rf /tmp/fn1; mkdir -p /tmp/fn1
node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name fa --tiles /tmp/fn1 2>&1 | tail -1
python3 /tmp/facerim.py /tmp/fk-discs.json /tmp/fn1/fa | cut -c1-200
sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [-0-9.]*,/lens: 1.5, fill: 0.1, face: 1,/" src/table/burst.ts
grep -o "lens: [^}]*}" src/table/burst.ts
