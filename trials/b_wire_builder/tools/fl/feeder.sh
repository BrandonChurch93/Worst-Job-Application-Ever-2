while ls /tmp/fl/hold/*.sh >/dev/null 2>&1; do
  if ! ls /tmp/fl/queue/*.sh >/dev/null 2>&1 && tail -1 /tmp/fl/walk5.log | grep -q "^drew"; then
    n=$(ls /tmp/fl/hold/*.sh | sort | head -1)
    mv $n /tmp/fl/queue/
    echo "fed $n $(date -u)" >> /tmp/fl/feeder.log
    until ! ls /tmp/fl/queue/*.sh >/dev/null 2>&1; do sleep 5; done
  fi
  pgrep -f walk5.sh >/dev/null || break
  sleep 5
done
echo "feeder ends $(date -u)" >> /tmp/fl/feeder.log
