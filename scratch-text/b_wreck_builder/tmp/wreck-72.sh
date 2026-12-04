until grep -q EXIT /tmp/wreck-b15.log && [ /tmp/wreck-b15.log -nt /tmp/wreck-k7.log ]; do sleep 5; done
bash /tmp/wreck-a.sh k8 10400,10238,10310,10370,10250,10430 > /tmp/wreck-k8.log 2>&1
