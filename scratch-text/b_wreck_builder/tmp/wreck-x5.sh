until grep -q "^EXIT" /tmp/wreck-x4.log; do sleep 10; done
cd /home/user/workspace/wja-scratch/c8/wreck-wt
sed -i 's/const DBG_NOLENS = true/const DBG_NOLENS = false/' src/arena/wounds/index.ts
echo "NOLENS true lines: $(grep -c 'DBG_NOLENS = true' src/arena/wounds/index.ts)"
bash /tmp/wreck-cam.sh on
node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/a2 --frames 8515,8452,8485,8317,8437,8515@tint,8515@flat,8515@dim1,8515@tint+flat+dim1,8515@shadow --format preview --tier draft
echo "RENDER EXIT $?"
bash /tmp/wreck-cam.sh off
bash /tmp/wreck-cam.sh state
echo "EXIT 0"
