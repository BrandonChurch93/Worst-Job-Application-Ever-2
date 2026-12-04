#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-150; echo "EXIT ${PIPESTATUS[0]}"; }
r --event flipper-save --frames 6908,6912,6916,6920,6924,6928,6932,6940 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name save10
r --event last-shot --frames 6997,6998,6999,7000,7001,7002 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last10-a
r --event last-shot --frames 7003,7004,7005,7006,7007,7008 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last10-b
r --event last-shot --frames 7009,7010,7011,7012,7013,7014 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last10-c
r --event last-shot --frames 7004,7010,7016 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name tail10
r --event ramp-roll --nth 2 --frames 6666,6670,6675,6680,6685,6689 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name rail10
echo DONE
