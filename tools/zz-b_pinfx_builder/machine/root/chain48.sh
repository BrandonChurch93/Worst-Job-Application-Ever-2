#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event inbox-take --frames 6120,6130,6136,6141,6147,6156,6162,6172,6180 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name storm28
echo DONE
