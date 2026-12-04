#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event last-shot --frames 6999,7000,7001,7002,7003,7004 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last16-a
r --event last-shot --frames 7005,7006,7007,7008,7009,7010 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last16-b
r --event last-shot --frames 7011,7012,7013,7014,7015,7016 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last16-c
echo DONE
