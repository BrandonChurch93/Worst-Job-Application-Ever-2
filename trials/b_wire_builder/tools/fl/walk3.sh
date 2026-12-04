set -o pipefail
log=/tmp/fl/walk3.log
until [ -f /tmp/fl/walk2-coarse.exit ]; do sleep 5; done
kill -TERM -- -$(cat /tmp/fl/walk2.pgid) 2>/dev/null
sleep 3
echo "walk2 stopped after coarse $(date -u)" >> $log
rc=0
draw() {
  local set=$1 list="" out cwd tool shift=0
  case $set in
    cb) cwd=/tmp/wjae-j13; tool=/tmp/fl/sf-cb.mjs; out=/tmp/fl/walk2-cb;;
    off) cwd=/tmp/d4; tool=scratch-frames.mjs; out=/tmp/fl/walk3-off;;
    on) cwd=/tmp/d5; tool=scratch-frames.mjs; shift=3284; out=/tmp/fl/walk3-on;;
  esac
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
for s in on off; do draw $s $coarse || { rc=$?; break; }; done
echo "EXIT walk3-coarse $rc $(date -u)" > /tmp/fl/walk3-coarse.exit
if [ $rc = 0 ]; then
  for start in $(seq 10070 20 10369); do
    block=$(seq -s, $start 2 $((start+18)))
    for s in on cb off; do draw $s $block || { rc=$?; break 2; }; done
  done
fi
echo "EXIT walk3 $rc $(date -u)" > /tmp/fl/walk3.exit
