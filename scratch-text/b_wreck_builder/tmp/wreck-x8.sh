until grep -q "^EXIT" /tmp/wreck-x6.log; do sleep 10; done
free=$(df -m / | tail -1 | awk '{print $4}'); echo "free $free MB"
if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
cd /home/user/workspace/wja-scratch/c8/wreck-wt
sed -i 's/const DBG_KEEPFRONT = false/const DBG_KEEPFRONT = true/' src/arena/wounds/plan.ts
bash /tmp/wreck-cam.sh on
node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/a3 --frames 8515@print,8515@tint,8515@flat,8515@dim1,8515@tint+flat+dim1,8515@shadow --format preview --tier draft
echo "RENDER EXIT $?"
bash /tmp/wreck-cam.sh off
sed -i 's/const DBG_KEEPFRONT = true/const DBG_KEEPFRONT = false/' src/arena/wounds/plan.ts
echo "KEEPFRONT true lines: $(grep -c 'DBG_KEEPFRONT = true' src/arena/wounds/plan.ts)"
bash /tmp/wreck-cam.sh state
echo "EXIT 0"
