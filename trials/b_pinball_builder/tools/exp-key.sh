cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6549,6906,6909)))")
sed -i "s/const INSIDE = { key: 2.6,/const INSIDE = { key: 6,/" src/table/real/ball/index.ts
i=0
for v in "1.5, fill: 0.1, face: 0" "0, fill: 0.1, face: 1"; do
  i=$((i+1)); sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [0-9.]*,/lens: $v,/" src/table/burst.ts; grep -o "lens: [^}]*}" src/table/burst.ts
  rm -rf /tmp/fk$i; mkdir -p /tmp/fk$i
  node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name fa --tiles /tmp/fk$i 2>&1 | tail -1
  python3 /tmp/facerim.py /tmp/fk-discs.json /tmp/fk$i/fa | cut -c1-200
done
sed -i "s/const INSIDE = { key: 6,/const INSIDE = { key: 2.6,/" src/table/real/ball/index.ts
sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [0-9.]*,/lens: 1.5, fill: 0.1, face: 1,/" src/table/burst.ts
git diff --stat | tail -1
