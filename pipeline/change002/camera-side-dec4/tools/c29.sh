#!/bin/bash
cd /tmp/k1/join2
J=src/scenes/fight/s4-bars-025-032/lens.ts
while IFS='|' read -r name glass; do
  [ -z "$name" ] && continue
  printf "R2-04\t{ id: 'R2-04', keep: ['pane.0'], from: '29.1', until: '30.1', he: [[518, 647, 76], [678, 671, 159]], a: { $glass } },\n" | python3 /tmp/k1/setrows.py $J
  node tools/scene-frames.mjs --scene fight --film-frames 9747,9761,9769,9776 --out /tmp/k1/c29/$name >/tmp/k1/c29/$name.log 2>&1; echo "$name EXIT $?"
done <<'C'
A|on: 'arena', at: [620, 665], az: -80, el: 10, lift: 100, tall: 240, fov: 45, open: 0
B|on: 'arena', at: [620, 665], az: -60, el: 12, lift: 100, tall: 240, fov: 45, open: 0
C|on: 'arena', at: [610, 662], az: -112, el: 30, lift: 95, tall: 250, fov: 45, open: 0
C
