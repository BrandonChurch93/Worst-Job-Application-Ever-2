# x38: the slam through its low lens: four-piece slab, heaved near pieces, torn near cracks, wall dust out (slam tree).
S=/home/user/workspace/wja-scratch/c8/wreck/s47
LOG=/tmp/wreck-x38.log
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ] && ! tail -1 $LOG | grep -q "^wait:"; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames
  local name=$1 tree=$2 out=$3 frames=$4
  cd $tree
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  rc=$?; echo "$name RENDER EXIT $rc"
  if [ "$rc" -ne 0 ]; then kill $W; echo "EXIT $rc"; exit $rc; fi
}
W8=/home/user/workspace/wja-scratch/c8/wreck/wire-de41
run slam $W8 l14s 8241,8242,8240,8239,8243,8238
rm -rf $W8/dist
kill $W
echo "EXIT 0"
