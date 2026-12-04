#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
echo A; node $F --event riot-blackout --before 6 --count 12 --every 6 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name riot-a 2>&1 | tail -1 | cut -c1-140; echo "EXIT $?"
echo B; node $F --event riot-blackout --before -66 --count 12 --every 6 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name riot-b 2>&1 | tail -1 | cut -c1-140; echo "EXIT $?"
echo C; node $F --event spiral --frames 6550,6553,6558,6570 --format preview --crop 960,540 --shrink 0.74 --columns 2 --keep --name spiral4 2>&1 | tail -1 | cut -c1-140; echo "EXIT $?"
echo DONE
