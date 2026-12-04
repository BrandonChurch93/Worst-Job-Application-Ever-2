#!/bin/bash
# usage: above.sh OUTDIR FRAMES
cd /home/user/workspace/wja-scratch/c8/wreck-wt
python3 ../wreck/s29/sw.py above > ../wreck/s30/$1.log 2>&1 && node ../wreck/frames.mjs --out ../wreck/s30/$1 --frames $2 >> ../wreck/s30/$1.log 2>&1
echo "EXIT $?" >> ../wreck/s30/$1.log
git checkout -- src/boss/film/shots.ts src/pages/step4/index.ts
echo "END dirty=$(git status --porcelain | wc -l)" >> ../wreck/s30/$1.log
