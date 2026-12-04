#!/bin/bash
F=6906,6907,6908,6909,6910,6911,6912,6913,6914,6915,6916,6917,6918
cd /home/user/workspace/repo && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format hd --crop 1920,1080 --shrink 0.25 --columns 7 --keep --name stB > /home/user/workspace/stB.log 2>&1; echo "before EXIT $?"
cd /home/user/workspace/pin741 && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format hd --crop 1920,1080 --shrink 0.25 --columns 7 --keep --name stA > /home/user/workspace/stA.log 2>&1; echo "after EXIT $?"
