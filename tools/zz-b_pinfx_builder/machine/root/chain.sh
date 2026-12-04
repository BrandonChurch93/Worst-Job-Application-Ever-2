#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
echo A; node $F --event strike --id street.highway --nth 2 --before 20 --count 12 --format hd --crop 340,240 --columns 4 --keep --name row12 2>&1 | tail -1 | cut -c1-300; echo "EXIT $?"
echo B; node $F --event strike --id street.highway --nth 2 --before -3 --count 3 --every 5 --format hd --crop 1920,1080 --shrink 0.4 --columns 1 --keep --name chase3 2>&1 | tail -1 | cut -c1-300; echo "EXIT $?"
echo C; node $F --event ramp-roll --before -4 --count 6 --every 4 --format hd --crop 300,240 --columns 6 --keep --name rail 2>&1 | tail -1 | cut -c1-300; echo "EXIT $?"
echo P1; node $F --event tier-fall --nth 1 --before -67 --count 1 --format preview --keep --name proof1 2>&1 | tail -1 | cut -c1-200; echo "EXIT $?"
echo P2; node $F --event frenzy-end --nth 1 --before -36 --count 1 --format preview --keep --name proof2 2>&1 | tail -1 | cut -c1-200; echo "EXIT $?"
cd /home/user/workspace/pin741
echo Q1; node $F --event tier-fall --nth 1 --before -67 --count 1 --format preview --keep --name proof1 2>&1 | tail -1 | cut -c1-200; echo "EXIT $?"
echo Q2; node $F --event frenzy-end --nth 1 --before -36 --count 1 --format preview --keep --name proof2 2>&1 | tail -1 | cut -c1-200; echo "EXIT $?"
echo DONE
