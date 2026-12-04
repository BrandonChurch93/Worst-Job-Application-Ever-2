set -o pipefail
log=/tmp/fl/walk2.log
rc=0
draw() { # set frames(file numbers, comma list)
  local set=$1 list="" out cwd tool shift=0
  case $set in
    cb) cwd=/tmp/wjae-j13; tool=/tmp/fl/sf-cb.mjs;;
    off) cwd=/tmp/d2; tool=scratch-frames.mjs;;
    on) cwd=/tmp/d3; tool=scratch-frames.mjs; shift=3284;;
  esac
  out=/tmp/fl/walk2-$set
  mkdir -p $out
  for f in $(echo $2 | tr ',' ' '); do
    g=$((f+shift))
    [ -f $out/f$(printf %06d $g).png ] || list="$list,$g"
  done
  list=${list#,}
  [ -n "$list" ] || return 0
  avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
  if [ "$avail" -lt 850 ]; then echo "STOP disk $avail" >> $log; return 9; fi
  (cd $cwd && node $tool --frames $list --out $out --format preview --tier draft >> $log 2>&1)
}
coarse=$(seq -s, 10070 20 10370)
for s in on off cb; do draw $s $coarse || { rc=$?; break; }; done
echo "COARSE done rc $rc $(date -u)" >> $log
echo "EXIT walk2-coarse $rc $(date -u)" > /tmp/fl/walk2-coarse.exit
if [ $rc = 0 ]; then
  for start in $(seq 10070 20 10369); do
    block=$(seq -s, $start 2 $((start+18)))
    for s in on cb off; do draw $s $block || { rc=$?; break 2; }; done
  done
fi
echo "EXIT walk2 $rc $(date -u)" > /tmp/fl/walk2.exit
