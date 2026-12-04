echo "START $(date -u +%H:%M:%SZ)"
cd /home/user/workspace/wja
rm -rf /tmp/k1/live; mkdir -p /tmp/k1/live
bash /tmp/k1/lv4.sh 2>&1 | grep -E "EXIT|DONE"
for k in "--key boss-fight" "--key boss-down" "--id rest-step4"; do node tools/still.mjs $k --tier draft --force 2>&1 | grep rendered | cut -c1-200; echo "NOW STILL EXIT ${PIPESTATUS[0]}"; done
bash /tmp/k1/scrm.sh 7673,7730,7790,7844,7912,7982,8034,8073,8133,8202,8244,8290,8367,8466,8553,8636,8692,8898,8958,9014,9059,9093,9138,9213,9294,9342,9396,9468,9528,9583,9637 /tmp/k1/sc3 | grep -E "EXIT"
echo "END $(date -u +%H:%M:%SZ)"
echo ALL DONE
