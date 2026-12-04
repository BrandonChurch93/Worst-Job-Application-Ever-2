#!/bin/bash
# usage: both.sh FILMDIR FILMFRAMES ABOVEDIR ABOVEFRAMES  (film lens first, then from above; restores the two switched files)
cd /home/user/workspace/wja-scratch/c8/wreck-wt
node ../wreck/frames.mjs --out ../wreck/s30/$1 --frames $2 > ../wreck/s30/$1.log 2>&1
echo "EXIT $?" >> ../wreck/s30/$1.log
python3 ../wreck/s29/sw.py above > ../wreck/s30/$3.log 2>&1 && node ../wreck/frames.mjs --out ../wreck/s30/$3 --frames $4 >> ../wreck/s30/$3.log 2>&1
echo "EXIT $?" >> ../wreck/s30/$3.log
git checkout -- src/boss/film/shots.ts src/pages/step4/index.ts
echo "END dirty=$(git status --porcelain | wc -l)" >> ../wreck/s30/$3.log
