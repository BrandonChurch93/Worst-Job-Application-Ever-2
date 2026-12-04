until grep -q "^EXIT" /tmp/wreck-x8.log; do sleep 10; done
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
B=/home/user/.perplexity/attachments/ff4b38866ec94d3288c249156bafa992/boss-slam-strip-scratch-0715.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
for job in "cam:$C:b15:8516,8682,8452,8600" "boss:$B:bs1:8245,8241,8250"; do
  IFS=: read name patch out frames <<< "$job"
  free=$(df -m / | tail -1 | awk '{print $4}'); echo "$name free $free MB"
  if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
  git apply "$patch"; echo "$name ON $?"
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out $S/$out --frames $frames --format preview --tier draft
  echo "$name RENDER EXIT $?"
  git apply -R "$patch"; echo "$name OFF $? changed $(git status --short | wc -l)"
done
echo "EXIT 0"
