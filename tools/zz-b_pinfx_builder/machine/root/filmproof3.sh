#!/bin/bash
F=4758,5200,5600,5850,5900,5915,5917,5925
cd /home/user/workspace/repo && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format preview --crop 960,540 --shrink 0.25 --columns 8 --keep --name proofmine > /home/user/workspace/proofmine.log 2>&1; echo "MINE EXIT $?"
cd /home/user/workspace/pin741 && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format preview --crop 960,540 --shrink 0.25 --columns 8 --keep --name proofoff > /home/user/workspace/proofbase.log 2>&1; echo "OFF EXIT $?"
