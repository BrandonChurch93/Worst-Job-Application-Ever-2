# x14: the cause of the face's difference at 10082 (h2 against the join): the plain frame first in a fresh session, then all my meshes off, the column off, the puffs off.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
cd $W
free=$(df -m / | tail -1 | awk '{print $4}'); echo "c1 free $free MB"
if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/c1 --frames 10082,10082@all,10082@smoke,10082@puff --format preview --tier draft
echo "c1 RENDER EXIT $?"
echo "outside wounds: $(git status --porcelain | grep -v 'src/arena/wounds/' | grep -v 'tests/c8-wounds' | tr '\n' ' ')"
echo "EXIT 0"
