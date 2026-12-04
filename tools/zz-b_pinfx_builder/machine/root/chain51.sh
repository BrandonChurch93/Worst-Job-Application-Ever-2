#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event inbox-take --frames 6134,6137,6141,6160,6163,6174 --format preview --crop 960,540 --shrink 0.66 --columns 3 --keep --name storm30
echo DONE
