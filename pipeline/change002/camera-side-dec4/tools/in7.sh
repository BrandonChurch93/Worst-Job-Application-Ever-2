#!/bin/bash
cd /tmp/k1
python3 tk1.py 1790 483 -90 13 190 440 101 | tail -5 | cut -c1-130
(cd join5 && node tools/scene-frames.mjs --scene fight --film-frames 12556,12590 --out /tmp/k1/in7a) || exit 2
python3 tk1.py 1790 483 -115 13 190 440 101 | tail -5 | cut -c1-130
(cd join5 && node tools/scene-frames.mjs --scene fight --film-frames 12556,12590 --out /tmp/k1/in7b) || exit 3
