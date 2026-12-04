#!/bin/bash
FR=8800,11300,12200,12400,12700,12826,12832
cd /tmp/k1/join5
git checkout -q -- src/scenes/fight || exit 9
git status --short
git rev-parse HEAD
node tools/scene-frames.mjs --scene fight --film-frames $FR --out /tmp/k1/p10old || exit 2
git -C /tmp/k1/fs show HEAD:src/scenes/fight/kit/lens.ts > src/scenes/fight/kit/lens.ts || exit 3
node tools/scene-frames.mjs --scene fight --film-frames $FR --out /tmp/k1/p10on || exit 4
sed -i "s/'pillar.2', 'pillar.3', 'pillar.4'/'pillar.2', 'pillar.4'/" src/scenes/fight/kit/lens.ts
grep -c "'pillar.2', 'pillar.4'" src/scenes/fight/kit/lens.ts
node tools/scene-frames.mjs --scene fight --film-frames $FR --out /tmp/k1/p10off || exit 5
git -C /tmp/k1/fs show HEAD:src/scenes/fight/kit/lens.ts > src/scenes/fight/kit/lens.ts || exit 6
