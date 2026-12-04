# x26: 8242 with every mesh of mine off first (the critic, 4:02 AM); the built folder stays between runs and goes at the end.
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ]; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames patches...
  local name=$1 tree=$2 out=$3 frames=$4; shift 4
  cd $tree
  for p in "$@"; do git apply "$p"; echo "$name ON $? $(basename $p)"; done
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  rc=$?; echo "$name RENDER EXIT $rc"
  for p in $(printf '%s\n' "$@" | tac); do git apply -R "$p"; echo "$name OFF $? $(basename $p)"; done
  if [ "$rc" -ne 0 ]; then kill $W; echo "EXIT $rc"; exit $rc; fi
}
run slamB /home/user/workspace/wja-scratch/c8/wreck/wire-de41 l6s 8242@all,8245,8246,8247,8248,8249,8251,8264,8244,8241,8240,8236,8250
run camA /home/user/workspace/wja-scratch/c8/wreck-wt l4c 8515,8516,8452 $C
rm -rf /home/user/workspace/wja-scratch/c8/wreck/wire-de41/dist /home/user/workspace/wja-scratch/c8/wreck-wt/dist
kill $W
echo "EXIT 0"
