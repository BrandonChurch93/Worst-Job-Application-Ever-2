echo "START $(date -u +%H:%M:%SZ)"
cd /tmp/basewt && git checkout -q --detach ee2da368; echo "BASE CO EXIT $? $(git rev-parse --short=8 HEAD)"
for k in "--key boss-fight" "--key boss-down" "--id rest-step4"; do node tools/still.mjs $k --tier draft --force 2>&1 | head -2 | cut -c1-200; echo "BASE STILL EXIT ${PIPESTATUS[0]}"; done
cd /home/user/workspace/wja
for k in "--key boss-fight" "--key boss-down" "--id rest-step4"; do node tools/still.mjs $k --tier draft --force 2>&1 | head -2 | cut -c1-200; echo "NOW STILL EXIT ${PIPESTATUS[0]}"; done
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
