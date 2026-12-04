until grep -q "^CHAIN DONE" /tmp/k1/o6.log; do sleep 5; done
bash /tmp/k1/o8.sh > /tmp/k1/o8.log 2>&1
