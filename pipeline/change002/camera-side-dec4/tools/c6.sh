#!/bin/bash
cd /tmp/k1/join2
J=src/scenes/fight/s3-bars-017-024/lens.ts
while IFS='|' read -r name glass; do
  [ -z "$name" ] && continue
  printf "WU-06\t{ id: 'WU-06', from: '23.1', until: '23.3+', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], a: { $glass } },\n" | python3 /tmp/k1/setrows.py $J
  node tools/scene-frames.mjs --scene fight --film-frames 9061,9076,9090,9104,9118,9131 --out /tmp/k1/c6/$name >/tmp/k1/c6/$name.log 2>&1; echo "$name EXIT $?"
done <<'C'
L|on: 'arrow', az: -128, el: 0, lift: 42, tall: 165, fov: 50, open: 0
C
cp /tmp/k1/fs/$J $J
