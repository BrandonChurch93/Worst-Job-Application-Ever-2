#!/bin/bash
cd /tmp/k1
for v in 8 11; do
  git -C fs show 44df33c7:src/scenes/fight/s8-bars-046-055/lens.ts | sed "s/lift: 178, tall: 760, fov: 6/lift: 178, tall: 760, fov: $v/" > join5/src/scenes/fight/s8-bars-046-055/lens.ts
  grep -c "tall: 760, fov: $v" join5/src/scenes/fight/s8-bars-046-055/lens.ts
  (cd join5 && node tools/scene-frames.mjs --scene fight --film-frames 12466 --out /tmp/k1/band$v) || exit 2
done
