cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ)"
rm -rf /tmp/k1/live /tmp/k1/live_new /tmp/k1/live_base
bash /tmp/k1/lv4.sh 2>&1 | rg "LIVE EXIT|START|problems" ; mv /tmp/k1/live /tmp/k1/live_new
git checkout -q c28a0259; echo "CO EXIT $?"
bash /tmp/k1/lv4.sh 2>&1 | rg "LIVE EXIT|START|problems"; mv /tmp/k1/live /tmp/k1/live_base
git checkout -q agent/c8s-camera; echo "BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
