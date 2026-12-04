#!/bin/bash
bash /tmp/k1/lay.sh 4e191322c || exit 9
cd /tmp/k1/join5
node tools/scene-frames.mjs --scene fight --film-frames 10633,11576,12819,12826,12832 --out /tmp/k1/p11e || exit 2
git checkout -q -- src/scenes/fight || exit 3
node tools/scene-frames.mjs --scene fight --film-frames 10633,11576,12819 --out /tmp/k1/p11old || exit 4
