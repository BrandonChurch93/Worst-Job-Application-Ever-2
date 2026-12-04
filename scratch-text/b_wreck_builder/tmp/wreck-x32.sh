# x32: owners by layers off: the white box on 8244, the pale puff on 8230, the dark brown band on 8241.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
LOG=/tmp/wreck-x32.log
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
run own $W8 l11o 8244@all,8244@inst,8230,8230@all,8230@puff,8241@all
rm -rf /home/user/workspace/wja-scratch/c8/wreck/wire-de41/dist
kill $W
echo "EXIT 0"
