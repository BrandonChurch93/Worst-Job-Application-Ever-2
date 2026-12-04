#!/bin/bash
F=6600,6760,6975
cd /home/user/workspace/pin741 && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format hd --crop 1920,1080 --shrink 0.25 --columns 3 --keep --name roofA > /home/user/workspace/roofA.log 2>&1; echo "BEFORE EXIT $?"
cd /home/user/workspace/repo && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format hd --crop 1920,1080 --shrink 0.25 --columns 3 --keep --name roofB > /home/user/workspace/roofB.log 2>&1; echo "AFTER EXIT $?"
