# x58: the veins breath at 0.05, three frames, the worktree.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
LOG=/tmp/wreck-x58.log
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ] && ! tail -1 $LOG | grep -q "^wait:"; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames
  local name=$1 tree=$2 out=$3 frames=$4
  cd $tree
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  rc=$?; echo "$name RENDER EXIT $rc"
  if [ "$rc" -ne 0 ]; then kill $W; echo "EXIT $rc"; exit $rc; fi
}
W8=/home/user/workspace/wja-scratch/c8/wreck-wt
until ! pgrep -f "wreck-x57.sh" >/dev/null; do sleep 5; done; a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before: $a MB"; if [ "$a" -lt 850 ]; then kill $W; echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
run heat $W8 h22 10250,10310,10370
rm -rf $W8/dist
kill $W
echo "EXIT 0"
