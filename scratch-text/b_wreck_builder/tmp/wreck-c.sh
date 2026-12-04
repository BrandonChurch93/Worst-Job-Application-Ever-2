cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/$1 --frames ${2:-10106,10166,10250} --format preview --tier draft
echo "EXIT $?"
