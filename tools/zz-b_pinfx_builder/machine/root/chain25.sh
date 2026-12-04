#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event last-shot --frames 6997,6998,6999,7000,7001,7002,7003,7004,7005,7006,7007,7008,7009,7010,7011,7012,7013,7014 --format hd --crop 470,350 --shrink 0.5 --columns 6 --keep --name last13 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo STEP1
node $F --event flipper-save --frames 6672,6822,6846 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name flash13 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
