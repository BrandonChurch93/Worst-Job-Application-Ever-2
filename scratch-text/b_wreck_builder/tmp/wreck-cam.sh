# on | off | state : the camera helper's two lying-lens patches in my worktree (scratch only; never committed)
cd /home/user/workspace/wja-scratch/c8/wreck-wt
A=/home/user/.perplexity/attachments/cf214b58f9f942f3be603852b87c64de/camera-lying-wayA-shots-on-cb4be3a6.patch
B=/home/user/.perplexity/attachments/cf214b58f9f942f3be603852b87c64de/camera-lying-wayA-others-on-cb4be3a6.patch
case "$1" in
 on) git apply $A && git apply $B; echo "CAM ON EXIT $?";;
 off) git apply -R $B && git apply -R $A; echo "CAM OFF EXIT $?";;
esac
echo "outside wounds: $(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds' | tr '\n' ' ')"; git status --short src/arena/wounds/arrow.ts
