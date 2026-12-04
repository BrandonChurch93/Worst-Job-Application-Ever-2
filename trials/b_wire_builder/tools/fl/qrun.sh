set -o pipefail
log=/tmp/fl/qrun.log
busy() { pgrep -f "scratch-frames.mjs|sf-cb.mjs|scratch-trace.mjs|scratch-time.mjs|scratch-emit.mjs|scratch-lamps.mjs|vitest|queue/[0-9]" > /dev/null; }
while [ ! -f /tmp/fl/qrun.stop ]; do
  j=$(ls /tmp/fl/queue/*.sh 2>/dev/null | sort | head -1)
  if [ -z "$j" ] || busy; then sleep 5; continue; fi
  avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
  if [ "$avail" -lt 850 ]; then echo "STOP disk $avail $(date -u)" >> $log; sleep 60; continue; fi
  echo "queue start $j $(date -u)" >> $log
  mv $j /tmp/fl/queue/run-$(basename $j)
  bash /tmp/fl/queue/run-$(basename $j) >> $log 2>&1
  echo "queue end $j $? $(date -u)" >> $log
  mv /tmp/fl/queue/run-$(basename $j) /tmp/fl/queue/done/$(basename $j)
done
