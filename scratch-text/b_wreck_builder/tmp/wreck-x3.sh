until grep -q "^EXIT" /tmp/wreck-a1.log; do sleep 10; done
cd /home/user/workspace/wja-scratch/c8/wreck-wt
[ -n "$(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds\|tests/zz')" ] && { echo "CAM PATCH STILL ON"; echo "EXIT 8"; exit 8; }
[ "$(df -m / | tail -1 | awk '{print $4}')" -lt 800 ] && { echo "DISK UNDER 800"; echo "EXIT 9"; exit 9; }
node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/x3 --frames 10069@puff,10069@smoke,10069@shadow --format preview --tier draft
echo "EXIT $?"
