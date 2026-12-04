# x13: waits for x12; then under the camera's whole patch: the switch draws of 8516 (whose are the kites and the hair fringe) and 8515 with the thin gaps and the room-lit sides.
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
until grep -q "^EXIT" /tmp/wreck-x12.log; do sleep 5; done
cd $W
free=$(df -m / | tail -1 | awk '{print $4}'); echo "l3c free $free MB"
if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi
git apply "$C"; echo "ON $? camera"
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/l3c --frames 8516@all,8516@inst,8516@o45.7,8516,8515 --format preview --tier draft
echo "l3c RENDER EXIT $?"
git apply -R "$C"; echo "OFF $? camera"
echo "outside wounds: $(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds' | tr '\n' ' ')"
echo "EXIT 0"
