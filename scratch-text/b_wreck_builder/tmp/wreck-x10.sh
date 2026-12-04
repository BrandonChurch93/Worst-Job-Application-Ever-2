# x10: after frames in my worktree under the camera's whole patch, then under the boss's strip + toss patches; before frames in the clean copy; then the heat frames (no patch).
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
B=/home/user/.perplexity/attachments/ff4b38866ec94d3288c249156bafa992/boss-slam-strip-scratch-0715.patch
T=/home/user/.perplexity/attachments/99ff7709b59348f3b51afe3081191776/acting-toss-012-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
K=/home/user/workspace/wja-scratch/c8/wreck/clean-cb4
true
run() { # tree name out frames patches...
  local tree=$1 name=$2 out=$3 frames=$4; shift 4
  cd $tree
  free=$(df -m / | tail -1 | awk '{print $4}'); echo "$name free $free MB"
  if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
  for p in "$@"; do git apply "$p"; echo "$name ON $? $(basename $p)"; done
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  echo "$name RENDER EXIT $?"
  for p in $(printf '%s\n' "$@" | tac); do git apply -R "$p"; echo "$name OFF $? $(basename $p)"; done
  echo "$name outside wounds: $(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds' | tr '\n' ' ') arrow: $(git status --short src/arena/wounds/arrow.ts)"
}
run $W camA l1c ${F1:-8516,8515,8452} $C
run $W bossA l1s ${F2:-8241,8244,8250} $B $T
run $K camB b16 8515,8452 $C
run $K bossB bs2 8244 $B $T
run $W heat h1 ${F3:-10069,10238,10106,10370,10310@puff,10310@smoke}
echo "EXIT 0"
