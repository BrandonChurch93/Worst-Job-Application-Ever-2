# x23: the Builder's order of 3:42 AM: slam 8242, 8243, 8245 to 8249, 8251, 8264 on the slam tree; then 8515, 8516, 8452 on my worktree under the camera's item 9 patch. One frame at a time, 850 MB to start a frame, stop under 820.
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ]; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames patches...
  local name=$1 tree=$2 out=$3 frames=$4; shift 4
  cd $tree
  for p in "$@"; do git apply "$p"; echo "$name ON $? $(basename $p)"; done
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  echo "$name RENDER EXIT $?"
  for p in $(printf '%s\n' "$@" | tac); do git apply -R "$p"; echo "$name OFF $? $(basename $p)"; done
}
run slamB /home/user/workspace/wja-scratch/c8/wreck/wire-de41 l6s 8242,8243,8245,8246,8247,8248,8249,8251,8264,8236,8240,8241,8244,8250
run camA /home/user/workspace/wja-scratch/c8/wreck-wt l4c 8515,8516,8452 $C
kill $W
echo "EXIT 0"
