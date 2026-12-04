cp /tmp/c8s-chk/pipeline/change002/c8-boss-same.mjs /tmp/c8s-base/pipeline/change002/c8-boss-same.mjs
rm -rf /tmp/same10; mkdir -p /tmp/same10
cd /tmp/c8s-base && node pipeline/change002/c8-boss-same.mjs --out /tmp/same10/base > /tmp/same10-base.log 2>&1; echo "BASE EXIT $?" >> /tmp/same10-base.log
rm -f /tmp/c8s-base/pipeline/change002/c8-boss-same.mjs
cd /tmp/c8s-chk && node pipeline/change002/c8-boss-same.mjs --out /tmp/same10/head --against /tmp/same10/base > /tmp/same10-head.log 2>&1; echo "EXIT $?" >> /tmp/same10-head.log
touch /tmp/same10.done
