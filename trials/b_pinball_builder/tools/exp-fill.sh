cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6904,6906,6908,6909,6911,6914,6916)))")
for v in 0.1 0.35 0.6; do
  sed -i "s/lens: 1.5, fill: [0-9.]*, whole: 1 }/lens: 1.5, fill: $v, whole: 1 }/" src/table/burst.ts; grep -o "lens: [^}]*}" src/table/burst.ts
  rm -rf /tmp/fq$v; mkdir -p /tmp/fq$v
  node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name fa --tiles /tmp/fq$v 2>&1 | tail -1
  python3 /tmp/facerim.py /tmp/fq-discs.json /tmp/fq$v/fa | cut -c1-200
done
sed -i "s/lens: 1.5, fill: [0-9.]*, whole: 1 }/lens: 1.5, fill: 0.1, whole: 1 }/" src/table/burst.ts
