#!/bin/bash
cd /home/user/workspace/repo
until grep -q "^DONE" /home/user/workspace/chain3.log; do sleep 3; done
F=pipeline/change002/pinfx-frames.mjs
echo T; node $F --event firehouse-kick --frames 6600,6700,6880,6930,6990,7020,7030,7040 --format preview --crop 960,540 --shrink 0.49 --columns 2 --keep --name town 2>&1 | tail -1 | cut -c1-140; echo "EXIT $?"
echo DONE
