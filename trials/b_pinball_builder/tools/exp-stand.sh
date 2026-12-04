cd /home/user/workspace/wjae
at() { python3 -c "import sys; print(','.join('%.4f'%((int(f)-4758)/60+0.0001) for f in sys.argv[1:]))" "$@"; }
setl() { sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [0-9.]*, whole: [0-9.]* }/lens: $2, fill: $3, face: $1, whole: $4 }/" src/table/burst.ts; }
S=$(at 6904 6906 6909 6911 6914)
i=0
for v in "0 1.5 0.1 1" "1 1.5 0.1 1" "1 0 0.1 1" "1 0.5 0.3 1"; do
  i=$((i+1)); setl $v; grep -o "lens: [^}]*}" src/table/burst.ts
  rm -rf /tmp/fu$i; mkdir -p /tmp/fu$i
  node pipeline/change002/pinball-frames.mjs --at $S --format preview --tier draft --name fa --tiles /tmp/fu$i 2>&1 | tail -1
  python3 /tmp/facerim.py /tmp/fb-discs.json /tmp/fu$i/fa | cut -c1-200
done
setl 1 1.5 0.1 1
