# x22: waits for x21. The slam on the wiring helper's slam tree (sha256 730adf04) with the camera helper's try 3 row laid by hand and my present wounds files; then 8515, 8516, 8452 on my worktree under the camera's item 9 patch.
until grep -q "^EXIT" /tmp/wreck-x21.log; do sleep 10; done
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
run() { # name tree out frames patches...
  local name=$1 tree=$2 out=$3 frames=$4; shift 4
  cd $tree
  free=$(df -m / | tail -1 | awk '{print $4}'); echo "$name free $free MB"
  if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi
  for p in "$@"; do git apply "$p"; echo "$name ON $? $(basename $p)"; done
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  echo "$name RENDER EXIT $?"
  for p in $(printf '%s\n' "$@" | tac); do git apply -R "$p"; echo "$name OFF $? $(basename $p)"; done
}
run slamA /home/user/workspace/wja-scratch/c8/wreck/wire-de41 l5s 8250,8244,8241,8236,8229,8240,8242,8243,8245,8246,8247,8248,8249,8251,8264
run camA /home/user/workspace/wja-scratch/c8/wreck-wt l4c 8515,8516,8452 $C
echo "EXIT 0"
