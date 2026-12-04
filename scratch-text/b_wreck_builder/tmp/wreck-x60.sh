# x60: the heat tree against the plain tip: six frames before the blast, four of the walk; then the live guard on the heat tree.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
LOG=/tmp/wreck-x60.log
( while sleep 5; do f=$(df -m / | tail -1 | awk '{print $4}'); if [ "$f" -lt 820 ] && ! tail -1 $LOG | grep -q "^wait:"; then echo "WATCH: $f MB, stopping the draw"; pkill -f "wreck/frames2.mjs"; fi; done ) &
W=$!
run() { # name tree out frames
  local name=$1 tree=$2 out=$3 frames=$4
  a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before $name: $a MB"; if [ "$a" -lt 850 ]; then kill $W; echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
  cd $tree
  WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$out --frames $frames --format preview --tier draft
  rc=$?; echo "$name RENDER EXIT $rc"
  if [ "$rc" -ne 0 ]; then kill $W; echo "EXIT $rc"; exit $rc; fi
}
H=/home/user/workspace/wja-scratch/c8/wreck/heat
T=/home/user/workspace/wja-scratch/c8/wreck/tip
until ! pgrep -f "wreck-x59.sh" >/dev/null; do sleep 5; done
run heat-pre $H p1 8230,8236,8244,8150,9030,9600
run tip-pre $T p0 8230,8236,8244,8150,9030,9600
run heat-walk $H w1 10250,10310,10370,10106
run tip-walk $T w0 10250,10310,10370,10106
rm -rf $T/dist
cd $H
rm -rf /tmp/same/wreck-heat60 /tmp/same/heat60-live
node pipeline/change002/c8-boss-same.mjs --only draw --out /tmp/same/wreck-heat60 > /tmp/wreck-x60-draw.log 2>&1; echo "LIVE DRAW EXIT $?"
mkdir -p /tmp/same/heat60-live; cp /tmp/same/wreck-heat60/live-*.png /tmp/same/heat60-live/
node pipeline/change002/c8-boss-same.mjs --only cmp --out /tmp/same/heat60-live --against /tmp/same/ee-live > /tmp/wreck-x60-cmp.log 2>&1; echo "GUARD EXIT $?"; tail -1 /tmp/wreck-x60-cmp.log
rm -rf /tmp/same/wreck-heat60 $H/dist
kill $W
echo "EXIT 0"
