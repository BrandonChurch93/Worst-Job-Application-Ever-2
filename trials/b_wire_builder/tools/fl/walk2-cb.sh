cd /tmp/wjae-j13
set -o pipefail
out=/tmp/fl/walk2-cb
mkdir -p $out
rc=0
for start in $(seq 10070 20 10370); do
  list=""
  for f in $(seq $start 2 $((start+18))); do
    [ $f -le 10370 ] || continue
    [ -f $out/f$(printf %06d $f).png ] || list="$list,$f"
  done
  list=${list#,}
  [ -n "$list" ] || continue
  avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
  if [ "$avail" -lt 850 ]; then echo "STOP disk $avail" >> /tmp/fl/walk2-cb.log; rc=9; break; fi
  node /tmp/fl/sf-cb.mjs --frames $list --out $out --format preview --tier draft >> /tmp/fl/walk2-cb.log 2>&1 || { rc=$?; break; }
done
echo "EXIT walk2-cb $rc $(date -u)" > /tmp/fl/walk2-cb.exit
