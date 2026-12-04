echo "START $(TZ=America/Boise date +'%I:%M %p MT')"; df -BM --output=avail,target /home/user/workspace | tail -1
bash /tmp/wreck-chk3b.sh > /tmp/wreck-chk3b.log 2>&1
bash /tmp/wreck-d6.sh
