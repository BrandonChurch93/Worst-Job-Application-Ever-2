sh /tmp/chk9.sh
cd /tmp/c8s-chk && rm -rf /tmp/same10/head && node pipeline/change002/c8-boss-same.mjs --out /tmp/same10/head --against /tmp/same10/base > /tmp/same10-head.log 2>&1; echo "EXIT $?" >> /tmp/same10-head.log
touch /tmp/chk10.done
