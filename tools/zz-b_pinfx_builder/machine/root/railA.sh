#!/bin/bash
cd /home/user/workspace/pin741 && node pipeline/change002/pinfx-frames.mjs --event ramp-roll --frames 6538,6544,6546,6550 --format hd --crop 1920,1080 --shrink 0.25 --columns 4 --keep --name railA > /home/user/workspace/railA.log 2>&1; echo "A EXIT $?"
