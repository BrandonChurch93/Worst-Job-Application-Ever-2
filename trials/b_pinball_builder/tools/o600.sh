[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || { echo "DISK STOP" > /tmp/o600/done.txt; exit 75; }
cd /tmp/s-laid
cp /tmp/fo-laid-near.json src/film-order.json
node pipeline/change002/pinball-played.mjs --at 5600,5780 --tier draft --tiles /tmp/o600/near > /tmp/o600/near.log 2>&1; echo "NEAR EXIT $? $(date -u +%H:%M:%SZ)" >> /tmp/o600/near.log
rm -rf /tmp/s-laid/dist
cp /tmp/fo-laid-lean.json src/film-order.json
node pipeline/change002/pinball-played.mjs --at 5450,5600,5630 --tier draft --tiles /tmp/o600/lean > /tmp/o600/lean.log 2>&1; echo "LEAN EXIT $? $(date -u +%H:%M:%SZ)" >> /tmp/o600/lean.log
rm -rf /tmp/s-laid/dist
cp /tmp/fo-laid-near.json src/film-order.json
echo "DONE $(date -u +%H:%M:%SZ)" > /tmp/o600/done.txt
