#!/bin/bash
L="kit/lens.ts s1-bars-005-008/lens.ts s2-bars-009-016/lens.ts s3-bars-017-024/lens.ts s4-bars-025-032/lens.ts s5-bars-033-034/lens.ts s6-bars-035-041/lens.ts s7-bars-042-045/lens.ts s8-bars-046-055/lens.ts"
cd /tmp/k1/join5
git rev-parse HEAD
for f in $L; do git -C /tmp/k1/fs show 392ff877:src/scenes/fight/$f > src/scenes/fight/$f || exit 5; done
node tools/scene-frames.mjs --scene fight --film-frames 12640,12700,12760,12826,12832 --out /tmp/k1/p9new || exit 2
for f in $L; do git -C /tmp/k1/fs show 04c1b492:src/scenes/fight/$f > src/scenes/fight/$f || exit 3; done
node tools/scene-frames.mjs --scene fight --film-frames 12640,12700,12760,12826,12832 --out /tmp/k1/p9old || exit 4
for f in $L; do git -C /tmp/k1/fs show 392ff877:src/scenes/fight/$f > src/scenes/fight/$f || exit 6; done
git status --short
