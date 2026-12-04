#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 7005,7010,7013,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name core24
echo DONE
