# x12: the heat's second draw (h2), no patch on: glow cap, cooling by the cap, dark plates, left bed, first breath; the plume on 10250, 10310.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
cd $W
free=$(df -m / | tail -1 | awk '{print $4}'); echo "h2 free $free MB"
if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/h2 --frames ${F:-10238,10069,10106,10370,10250,10310,10082} --format preview --tier draft
echo "h2 RENDER EXIT $?"
echo "EXIT 0"
