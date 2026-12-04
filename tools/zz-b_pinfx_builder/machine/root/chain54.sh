#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event inbox-take --frames 6124,6128,6135,6137,6139,6147,6152,6168,6178 --format preview --crop 960,540 --shrink 0.45 --columns 3 --keep --name storm35
echo DONE
