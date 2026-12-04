until grep -q EXIT /tmp/wreck-k10.log; do sleep 10; done
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
A=/home/user/.perplexity/attachments/cf214b58f9f942f3be603852b87c64de/camera-lying-wayA-shots-on-cb4be3a6.patch
B=/home/user/.perplexity/attachments/cf214b58f9f942f3be603852b87c64de/camera-lying-wayA-others-on-cb4be3a6.patch
[ "$(df -m / | tail -1 | awk '{print $4}')" -lt 800 ] && { echo "DISK UNDER 800"; echo "EXIT 9"; exit 9; }
git apply $A && git apply $B; echo "CAM ON $?"
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/a1 --frames 8515,8452,8317,8485,8437 --format preview --tier draft
R=$?
git apply -R $B && git apply -R $A; echo "CAM OFF $? changed $(git status --short | wc -l)"
echo "EXIT $R"
