until grep -q "^EXIT" /tmp/wreck-k11.log; do sleep 10; done
cd /home/user/workspace/wja-scratch/c8/wreck-wt
grep -c "DBG_NOLENS = true" src/arena/wounds/index.ts
node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/x4 --frames 10069 --format preview --tier draft
echo "EXIT $?"
