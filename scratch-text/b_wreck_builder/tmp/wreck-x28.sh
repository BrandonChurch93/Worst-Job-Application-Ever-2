# x28: the slam's floor (net, tipped plates, the wall's dust and lips) through the camera's trial 10 lens, boss's slam puffs off; then the smoke's pair on 10310.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ]; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames
  local name=$1 tree=$2 out=$3 frames=$4
  cd $tree
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  rc=$?; echo "$name RENDER EXIT $rc"
  if [ "$rc" -ne 0 ]; then kill $W; echo "EXIT $rc"; exit $rc; fi
}
W8=/home/user/workspace/wja-scratch/c8/wreck/wire-de41
run slamE $W8 l9s 8232,8236,8240,8241,8242,8244,8247,8238@all,8244@all,8247@all
run smokeA /home/user/workspace/wja-scratch/c8/wreck-wt h8 10310,10310@smoke
rm -rf /home/user/workspace/wja-scratch/c8/wreck/wire-de41/dist /home/user/workspace/wja-scratch/c8/wreck-wt/dist
kill $W
echo "EXIT 0"
