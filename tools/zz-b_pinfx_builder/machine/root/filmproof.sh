#!/bin/bash
F=4758,5000,5400,5733,6000,6101
cd /home/user/workspace/pin741 && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format preview --crop 960,540 --shrink 0.25 --columns 6 --keep --name proofbase > /home/user/workspace/proofbase.log 2>&1; echo "BASE EXIT $?"
cd /home/user/workspace/repo && node pipeline/change002/pinfx-frames.mjs --event drain --frames $F --format preview --crop 960,540 --shrink 0.25 --columns 6 --keep --name proofmine > /home/user/workspace/proofmine.log 2>&1; echo "MINE EXIT $?"
