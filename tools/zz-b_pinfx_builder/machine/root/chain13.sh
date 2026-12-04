#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
echo A; node $F --event riot-blackout --before 6 --count 12 --every 6 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name riot2-a 2>&1 | tail -1 | cut -c1-140; echo "EXIT ${PIPESTATUS[0]}"
echo B; node $F --event riot-blackout --before -66 --count 12 --every 6 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name riot2-b 2>&1 | tail -1 | cut -c1-140; echo "EXIT ${PIPESTATUS[0]}"
echo C; node $F --event ramp-roll --before 0 --count 12 --every 3 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name rail2 2>&1 | tail -1 | cut -c1-140; echo "EXIT ${PIPESTATUS[0]}"
echo DONE
