# x15: the join's own frames again from the clean copy of cb4be3a6 (the 03:05 UTC batch of b14 does not agree with the rest): 10082 first, then 10070, 10094, 10118, 10130.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
K=/home/user/workspace/wja-scratch/c8/wreck/clean-cb4
cd $K
echo "clean copy head $(git rev-parse HEAD) changed $(git status --short | wc -l)"
[ "$(git status --short | wc -l)" != "0" ] && { echo "CLEAN COPY NOT CLEAN"; echo "EXIT 8"; exit 8; }
free=$(df -m / | tail -1 | awk '{print $4}'); echo "b17 free $free MB"
if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/b17 --frames ${F:-10082,10070,10094,10118,10130} --format preview --tier draft
echo "b17 RENDER EXIT $?"
echo "changed after $(git status --short | wc -l)"
echo "EXIT 0"
