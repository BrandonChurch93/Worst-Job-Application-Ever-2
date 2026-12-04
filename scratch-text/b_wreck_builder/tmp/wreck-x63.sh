# x63: after x62. (1) the heat tree with FALL_STEER on, a copy (heat-on), four walk frames, for the px of off against on. (2) the joint tree, 10106 with the bodies off, for what the pale patch is.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
LOG=/tmp/wreck-x63.log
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
O=/home/user/workspace/wja-scratch/c8/wreck/heat-on
B=/home/user/workspace/wja-scratch/c8/wreck/both
until ! pgrep -f "wreck-x62.sh" >/dev/null; do sleep 5; done
rm -rf $O; cp -al $H $O; rm -rf $O/dist
sed 's/^export const FALL_STEER: boolean = false/export const FALL_STEER: boolean = true/' $H/src/arena/wounds/plan.ts > $O/src/arena/wounds/plan.ts.new && mv $O/src/arena/wounds/plan.ts.new $O/src/arena/wounds/plan.ts
grep -c "^export const FALL_STEER: boolean = true" $O/src/arena/wounds/plan.ts; grep -c "^export const FALL_STEER: boolean = false" $H/src/arena/wounds/plan.ts
run heat-on-walk $O w2 10250,10310,10370,10106
rm -rf $O/dist
run both-bodies-off $B g3 10106@bodies
rm -rf $B/dist
kill $W
echo "EXIT 0"
