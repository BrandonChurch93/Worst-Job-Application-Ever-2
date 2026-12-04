# x20: the h5 heat (a cap that falls off inside each patch, hearts, light on the plates' edges) and the thicker puff smoke, from above.
C=/home/user/.perplexity/attachments/1157a18586fd440a9a9ae21bdc3b0b0e/camera-item9-trial15-whole-on-cb4be3a6.patch
B=/home/user/.perplexity/attachments/ff4b38866ec94d3288c249156bafa992/boss-slam-strip-scratch-0715.patch
T=/home/user/.perplexity/attachments/99ff7709b59348f3b51afe3081191776/acting-toss-012-on-cb4be3a6.patch
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
run() { # name out frames patches...
  local name=$1 out=$2 frames=$3; shift 3
  cd $W
  free=$(df -m / | tail -1 | awk '{print $4}'); echo "$name free $free MB"
  if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi
  for p in "$@"; do git apply "$p"; echo "$name ON $? $(basename $p)"; done
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  echo "$name RENDER EXIT $?"
  for p in $(printf '%s\n' "$@" | tac); do git apply -R "$p"; echo "$name OFF $? $(basename $p)"; done
  echo "$name outside wounds: $(git status --short | grep -v 'src/arena/wounds/\|tests/c8-wounds' | tr '\n' ' ') arrow: $(git status --short src/arena/wounds/arrow.ts)"
}
run heatA h5 10250,10310,10069,10238
echo "EXIT 0"
