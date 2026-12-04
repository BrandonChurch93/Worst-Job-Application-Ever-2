set -o pipefail
log=/tmp/fl/walk5.log
rc=0
draw() {
  local set=$1 list="" out cwd tool shift=0
  case $set in
    cb) cwd=/tmp/wjae-j13; tool=/tmp/fl/sf-cb.mjs; out=/tmp/fl/walk2-cb;;
    off) cwd=/tmp/d6; tool=scratch-frames.mjs; out=/tmp/fl/walk4-off;;
    on) cwd=/tmp/d7; tool=scratch-frames.mjs; shift=3284; out=/tmp/fl/walk4-on;;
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
runq() {
  for j in $(ls /tmp/fl/queue/*.sh 2>/dev/null | sort); do
    avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
    if [ "$avail" -lt 850 ]; then echo "STOP disk $avail (queue)" >> $log; return 0; fi
    echo "queue start $j $(date -u)" >> $log
    bash $j >> $log 2>&1
    echo "queue end $j $? $(date -u)" >> $log
    mv $j /tmp/fl/queue/done/
  done
}
coarse=$(seq -s, 10070 20 10370)
for s in on off; do draw $s $coarse || { rc=$?; break; }; done
echo "EXIT walk5-coarse $rc $(date -u)" > /tmp/fl/walk5-coarse.exit
if [ $rc = 0 ]; then
  for start in $(seq 10070 20 10369); do
    block=$(seq -s, $start 2 $((start+18)))
    for s in on cb off; do runq; draw $s $block || { rc=$?; break 2; }; done
  done
fi
echo "EXIT walk5 $rc $(date -u)" > /tmp/fl/walk5.exit
