#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 6999,7001,7003,7005,7008,7011 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name lead27
echo DONE
