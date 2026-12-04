#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7005,7008,7012,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name core21
echo STEP1
r --event last-shot --frames 7008 --format hd --tier review --crop 470,350 --shrink 1 --columns 1 --keep --name rev7008
echo DONE
