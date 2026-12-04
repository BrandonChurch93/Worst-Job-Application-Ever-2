until grep -q "^EXIT" /tmp/wreck-a1.log; do sleep 10; done
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
[ "$(git status --short | wc -l)" != "0" ] && { echo "CLEAN COPY NOT CLEAN"; echo "EXIT 8"; exit 8; }
[ "$(df -m / | tail -1 | awk '{print $4}')" -lt 800 ] && { echo "DISK UNDER 800"; echo "EXIT 9"; exit 9; }
sed -i 's/castShadow = true/castShadow = false/' src/arena/wounds/index.ts; echo "edited lines $(git diff --stat | tail -1)"
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/x2 --frames 10069 --format preview --tier draft
R=$?
git checkout -- src/arena/wounds/index.ts; echo "changed $(git status --short | wc -l)"
echo "EXIT $R"
