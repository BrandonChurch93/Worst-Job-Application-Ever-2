cd /tmp/wt-burst
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6540,6545,6549,6553,6558)))")
for p in 6 3 1.5; do
  sed -i "s/  arrowLamp: \[[0-9.]*, 0.7, 1.5\],/  arrowLamp: [$p, 0.7, 1.5],/" src/table/pinfx.ts
  grep -n "arrowLamp: \[" src/table/pinfx.ts
  rm -rf /tmp/fa$p; mkdir -p /tmp/fa$p
  node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name fa --tiles /tmp/fa$p 2>&1 | tail -1
done
git checkout -q src/table/pinfx.ts; git status --short | head -3
