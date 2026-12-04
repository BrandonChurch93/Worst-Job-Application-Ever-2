#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 6531,6540,6672,6680,6822,7008 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name whole19
echo DONE
