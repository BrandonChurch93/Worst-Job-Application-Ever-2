until grep -q "^EXIT" /tmp/wreck-x5.log; do sleep 10; done
free=$(df -m / | tail -1 | awk '{print $4}'); echo "free $free MB"
if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
cd /home/user/workspace/wja-scratch/c8/wreck-wt
echo "outside wounds: $(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds\|tests/zz-' | tr '\n' ' ')"
echo "NOLENS true lines: $(grep -c 'DBG_NOLENS = true' src/arena/wounds/index.ts)"
node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/k12 --frames 10238,10069,10106,10166,10310,10370,10400,10250,10202,10065 --format preview --tier draft
echo "EXIT $?"
