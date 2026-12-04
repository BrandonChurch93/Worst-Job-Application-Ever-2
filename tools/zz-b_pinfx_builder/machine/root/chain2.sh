#!/bin/bash
F=pipeline/change002/pinfx-frames.mjs
cd /home/user/workspace/pin741
echo D; node $F --event ramp-roll --before -3 --count 1 --format hd --crop 340,240 --keep --name diamond 2>&1 | tail -1 | cut -c1-120; echo "EXIT $?"
cd /home/user/workspace/repo
echo C; node $F --event ramp-roll --before -4 --count 6 --every 4 --format hd --crop 440,300 --columns 3 --centre 700,330 --keep --name rail 2>&1 | tail -1 | cut -c1-200; echo "EXIT $?"
echo DONE
