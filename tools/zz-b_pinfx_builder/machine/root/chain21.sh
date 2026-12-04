#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-150; echo "EXIT ${PIPESTATUS[0]}"; }
r --event riot-blackout --frames 6822,6846 --format hd --crop 700,560 --shrink 1 --columns 2 --keep --name riot11
echo STEP1
r --event flipper-save --frames 6908,6912,6916,6920,6924,6928,6932,6940 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name save11
echo STEP2
r --event last-shot --frames 6999,7002,7005,7008,7011,7014 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name last11
echo STEP3
r --event ramp-roll --nth 2 --frames 6666,6670,6675,6680,6685,6689 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name rail11
echo DONE
