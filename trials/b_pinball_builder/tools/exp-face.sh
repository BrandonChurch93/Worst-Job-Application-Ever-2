cd /tmp/wt-burst
at() { python3 -c "import sys; print(','.join('%.4f'%((int(f)-4758)/60+0.0001) for f in sys.argv[1:]))" "$@"; }
setm() { sed -i "s/export const FILMED = { most: [0-9.]* }/export const FILMED = { most: $1 }/" src/table/real/ball/fast.ts; }
setl() { sed -i "s/lens: [0-9.]*, fill: [0-9.]*, face: [0-9.]* }/lens: $2, fill: $3, face: $1 }/" src/table/burst.ts; }
R=$(at 5654 5660 6132 6545 6549 6553)
S=$(at 6904 6906 6909 6911 6914)
for m in 0.9 0.8; do
  setm $m; grep -o "FILMED = {[^}]*}" src/table/real/ball/fast.ts
  rm -rf /tmp/fm$m; mkdir -p /tmp/fm$m
  node pipeline/change002/pinball-frames.mjs --at $R --format preview --tier draft --name fa --tiles /tmp/fm$m 2>&1 | tail -1
done
setm 0.9
i=0
for v in "0 1.5 0.1" "1 1.5 0.1" "1 0.5 0.1" "1 1.5 0.6" "0.5 1.5 0.3"; do
  i=$((i+1)); setl $v; grep -o "lens: [^}]*}" src/table/burst.ts
  rm -rf /tmp/fs$i; mkdir -p /tmp/fs$i
  node pipeline/change002/pinball-frames.mjs --at $S --format preview --tier draft --name fa --tiles /tmp/fs$i 2>&1 | tail -1
done
setl 1 1.5 0.1
git status --short | head -5
