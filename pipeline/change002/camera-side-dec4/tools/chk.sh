echo "START $(date -u +%H:%M:%SZ)"
cd /home/user/workspace/wja
rm -rf /tmp/k1/live; mkdir -p /tmp/k1/live
bash /tmp/k1/lv4.sh 2>&1 | grep -E "EXIT|DONE"
for k in "--key boss-fight" "--key boss-down" "--id rest-step4"; do node tools/still.mjs $k --tier draft --force 2>&1 | grep rendered | cut -c1-200; echo "NOW STILL EXIT ${PIPESTATUS[0]}"; done
rm -rf /tmp/k1/stn; mkdir -p /tmp/k1/stn; cp out/work/stills/{key-boss-fight,key-boss-down,still-rest-step4}-hd-draft.png /tmp/k1/stn/
python3 /tmp/k1/dif.py /tmp/k1/live /tmp/k1/live_base 2>&1 | tail -2; echo "LIVE DIF EXIT $?"
python3 /tmp/k1/dif.py /tmp/k1/stn /tmp/k1/stb 2>&1 | tail -2; echo "STILLS DIF EXIT $?"
echo "END $(date -u +%H:%M:%SZ)"
echo ALL DONE
